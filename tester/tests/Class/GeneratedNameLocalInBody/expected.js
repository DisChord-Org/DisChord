import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'ready', once: true },
    async run(usuario, cliente) {
        const ctx = { cliente };
        function Embed() {
            return 1;
        }
    },
});
