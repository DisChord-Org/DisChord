import path from "node:path";
import { GeneratedNames } from "../../names/GeneratedNames";

import { DisChordNode, DisChordNodeType, DisChordTokenType, StartBotNode } from "../../../types";
import { intentsMap, SeyfertLocations } from "../../../tables/mappings";
import { startBotCustomEntries, startBotPrefixes } from "../../../tables/schemas";
import { SubGenerator } from "../../../../chord/Generator/SubGenerator";
import { TokenType, TokenTypeUnion } from "../../../../chord/model/types";
import { GuildOutageRuntime } from "../../../corelib/runtime/GuildOutageRuntime";

/**
 * Generator class responsible for generating code related to starting the bot and setting up the client in DisChord.
 */
export default class ClientInitVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    /**
     * The node type string that triggers the activation of this specific sub-generator.
     * @public
     * @static
     */
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.ENCENDER_BOT;
    
    /**
     * Generates code for a StartBotNode, which represents the initialization of the bot in DisChord.
     * It extracts the necessary configuration from the node, generates a Seyfert configuration file, and returns the code to start the client.
     * @param node The StartBotNode representing the bot initialization to generate code for.
     * @returns The generated code for starting the bot.
     */
    visit (node: StartBotNode): string {
        const { node: prefixNode, items: prefixes } = startBotPrefixes(node.object);

        const prefix = this.parent.visit(prefixNode);
        const isArray = prefixNode.type === TokenType.LISTA;
        const includeSlash = prefixes.some(p => p.type === TokenType.LITERAL && p.value === '/');

        const seyfertConfig = this.generateSeyfertConfig(node);
        this.parent.context.extraFiles.set(this.parent.context.projectRoot.resolve('seyfert.config.mjs'), seyfertConfig);

        this.requireOutputDirectories();

        const token = this.awaited(node.object.blocks['token'] as DisChordNode);

        return this.clientTemplate(token, isArray ? prefix : `[${prefix}]`, includeSlash, this.customProperties(node));
    }

    /**
     * The code that creates and starts the client. The token is handed to `start()` here, so it is
     * never written into `seyfert.config.mjs`, a file at the project root.
     * @param token The generated expression of the bot token.
     * @param prefixes The generated array of command prefixes.
     * @param includeSlash Whether the slash commands must be uploaded once the client is up.
     * @param customProperties The assignments of the block's custom properties to the client.
     * @returns The generated client code.
     * @private
     */
    private clientTemplate (token: string, prefixes: string, includeSlash: boolean, customProperties: string): string {
        return `
            ${GeneratedNames.importStatement('client', '"')}
            const ${GeneratedNames.ClientConstantName} = new Client({
                commands: {
                    prefix: () => ${prefixes},
                    reply: () => true
                },
                handlePayload: ${GuildOutageRuntime.renderHandlePayload()}
            });

            ${GeneratedNames.ClientConstantName}.setServices({
                cache: {
                    disabledCache: { bans: true, emojis: true, stickers: true, roles: true, presences: true }
                }
            });

            ${customProperties}

            ${GeneratedNames.ClientConstantName}.start({ token: ${token} }).then(async () => {
                ${includeSlash ? `await ${GeneratedNames.ClientConstantName}.uploadCommands().catch(error => console.log(error));` : ''}
            });

            process.on('unhandledRejection', async (err) => {
                console.error(err);
            });
        `;
    }

    /**
     * The custom properties of the block, set on the client before it starts so every command and
     * event finds them. Each value is awaited, so one that is a promise (a call to an async
     * function) is stored resolved; awaiting a value that isn't a promise changes nothing.
     * @param node The StartBotNode with the block.
     * @returns One assignment per custom property, in source order.
     * @private
     */
    private customProperties (node: StartBotNode): string {
        return startBotCustomEntries(node.object)
            .map(([ key, value ]) => `${GeneratedNames.ClientConstantName}[${JSON.stringify(key)}] = ${this.awaited(value)};`)
            .join('\n');
    }

    /**
     * A value, awaited unless it is a literal or already awaits on its own.
     * @private
     */
    private awaited (value: DisChordNode): string {
        const code = this.parent.visit(value);

        return (value.type as string) === TokenType.LITERAL || code.trimStart().startsWith('await ') ? code : `await (${code})`;
    }

    /**
     * Generates the Seyfert configuration file content based on the provided StartBotNode.
     * @param node The StartBotNode containing the configuration for the bot, including the intents.
     * @returns The generated Seyfert configuration file content.
     */
    private generateSeyfertConfig(node: StartBotNode): string {
        const { blocks } = node.object;
        const intentsNode = blocks['intenciones'];

        let intents = "[]";

        if (intentsNode && intentsNode.type === TokenType.LISTA) {
            const list = intentsNode.body.map(item => {
                const val = (item as { value?: { toString(): string } }).value?.toString().replace(/"/g, '');
                const mapped = intentsMap[val as string];
                return `"${mapped}"`;
            });
            intents = `[ ${list.join(',')} ]`;
        }

        return `
            import { GatewayIntentBits } from "seyfert/lib/types/index.js";
            import { config } from "seyfert";

            export default config.bot({
                intents: ${intents},
                locations: {
                    base: "dist",
                    commands: "${SeyfertLocations.commands}",
                    events: "${SeyfertLocations.events}",
                    components: "${SeyfertLocations.components}"
                }
            });
        `;
    }

    /**
     * Asks for the directories Seyfert's loader scans to exist in the output, even if the project
     * has nothing to put in them. Only asks: creating them is the compile command's job, once it
     * knows the compile succeeded and isn't just a check.
     */
    private requireOutputDirectories() {
        Object.values(SeyfertLocations).forEach(dir => {
            this.parent.context.extraDirectories.add(path.join(this.parent.context.distDir, dir));
        });
    }
}