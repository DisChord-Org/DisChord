import { SharedModule } from "../../../chord/model/SharedModule";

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
 * In an interaction or a command only the first message of a run answers it and every other one is a
 * new message (a follow-up, or a write to the channel), so a second `enviar mensaje` never replaces the
 * first and each returned message can be deleted or edited on its own. Which one was first is kept, as
 * the promise of its answer, under a symbol on the context of the run: two sent at once still answer once.
 *
 * @type {SharedModule}
 */
export const createMessageModule: SharedModule = {
    path: 'lib/createMessage.js',
    content: `
    const ANSWER = Symbol.for('dischord.createMessage.answer');

    // the first message of a run answers it and the rest are new ones: the promise of that answer is kept on the context of the run
    const answer = async (context, first, rest) => {
        if (context[ANSWER]) {
            await context[ANSWER].catch(() => {});
            return await rest();
        }

        context[ANSWER] = first();
        return await context[ANSWER];
    };

    export const ${createMessageHelperName} = async (channel, options, interactionContext, ctx, user) => {
        const { cliente, contexto, mensaje, componente } = ctx || {};

        // the route takes the id: a channel gives its own
        const channelId = channel?.id ?? channel;

        // Discord takes a text: a number is sent as written
        if (typeof options.content === 'number') options.content = String(options.content);

        // only the answer to an interaction can be private: never send it in public instead
        const isPrivate = ((options.flags ?? 0) & 64) !== 0;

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

        // if we're inside an interaction (a component, or a slash command): its answer, then follow-ups
        const replyContext = interactionContext?.interaction ? interactionContext : contexto ?? componente;

        const interaction = replyContext?.interaction;

        if (interaction) {
            return await answer(replyContext,
                async () => {
                    // answered already with a message of its own, not deferred: this one is a new message too
                    if (interaction.replied && !interaction.deferred) return await interaction.followup(options);

                    // deferring first makes the edit hand back a message that can be deleted; best effort, a failed defer falls through to the edit
                    // whether a reply is private is decided by the defer: the edit cannot change it
                    if (isPrivate && interaction.deferred) throw new Error("DisChord Error: No se pudo responder en privado: la respuesta ya estaba diferida en público.");
                    if (!interaction.replied) await replyContext.deferReply(isPrivate).catch(() => {});
                    return await replyContext.editOrReply(isPrivate ? { ...options, flags: options.flags & ~64 } : options, true);
                },
                () => interaction.followup(options)
            );
        }

        if (isPrivate) {
            throw new Error("DisChord Error: No se pudo responder en privado: solo se puede al responder a un comando slash o a un componente.");
        }

        // if we're inside a prefix command: a reply with no placeholder (or the edit of one it deferred), then new messages
        if (contexto && contexto.message) {
            return await answer(contexto,
                () => contexto.deferred ? contexto.editOrReply(options, true) : contexto.write(options, true),
                () => contexto.write(options, true)
            );
        }

        // if we're inside a command events
        if (mensaje && mensaje.write) {
            return await mensaje.write(options, true);
        }

        throw new Error("DisChord Error: No se pudo enviar el mensaje. Falta el parámetro 'canal' o no hay un contexto de respuesta (comando/mensaje).");
    };
`
};
