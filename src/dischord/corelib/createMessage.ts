import { SharedModule } from "../../chord/model/SharedModule";

/**
 * The name the shared `createMessage` module exports and the generated code calls. Written once:
 * the module, the rule that imports it and the visitor that calls it read it from here.
 * @type {string}
 */
export const createMessageHelperName = 'createMessage';

/**
 * A shared module: its `path`, relative to the project's `dist` directory, where `CompileCommand` writes it,
 * and its `content`.
 *
 * Raw JavaScript string content for the shared, standalone `createMessage` runtime module.
 * Written once to `dist/lib/createMessage.js` by `CompileCommand` (only when at least one
 * compiled file actually needs it) and imported by any command/event file that calls it,
 * instead of every generated file duplicating the whole helper inline.
 *
 * The module exports `createMessage(channel, options, interactionContext, ctx, user)`. It sends to
 * the direct message of `user` (and to `channel` too, when both are given), else to `channel`, else
 * replies in the component interaction, the command or the message of the event it runs in, and
 * throws if there is none of those. A number as `options.content` is sent as its text, and `channel` is an id or
 * anything with one (a channel). `ctx` carries the injected `cliente`, `contexto` and `mensaje`.
 *
 * @type {SharedModule}
 */
export const createMessageModule: SharedModule = {
    path: 'lib/createMessage.js',
    content: `
    export const ${createMessageHelperName} = async (channel, options, interactionContext, ctx, user) => {
        const { cliente, contexto, mensaje } = ctx || {};

        // the route takes the id: a channel gives its own
        const channelId = channel?.id ?? channel;

        // Discord takes a text: a number is sent as written
        if (typeof options.content === 'number') options.content = String(options.content);

        // if user (direct message), alongside the channel when both are given
        if (user) {
            const sent = channelId ? await cliente.messages.write(channelId, options) : undefined;
            const direct = await cliente.users.write(typeof user === 'string' ? user : user.id, options);
            return sent ?? direct;
        }

        // if channel
        if (channelId) {
            return await cliente.messages.write(channelId, options);
        }

        // if we're inside a component interaction
        if (interactionContext && interactionContext.editOrReply) {
            if (!interactionContext.deferred) {
                await interactionContext.deferReply().catch(() => {});
            }
            return await interactionContext.editOrReply(options, true);
        }

        // if we're inside a command
        if (contexto && contexto.editOrReply) {
            if (!contexto.deferred) {
                await contexto.deferReply().catch(() => {});
            }
            return await contexto.editOrReply(options, true);
        }

        // if we're inside a command events
        if (mensaje && mensaje.write) {
            return await mensaje.write(options, true);
        }

        throw new Error("DisChord Error: No se pudo enviar el mensaje. Falta el parámetro 'canal' o no hay un contexto de respuesta (comando/mensaje).");
    };
`
};
