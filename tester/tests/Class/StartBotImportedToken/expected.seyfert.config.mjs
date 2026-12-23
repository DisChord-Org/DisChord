import { GatewayIntentBits } from "seyfert/lib/types/index.js";
import { config } from "seyfert";
export default config.bot({
intents: [],
locations: {
base: "dist",
commands: "comandos",
events: "eventos",
components: "componentes"
}
});
