import { Test } from "../../../Test";

/**
 * @class ClientServersTest
 * @description It has to await `cliente.servidores` and patch the client where the bot is started
 */
export class ClientServersTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Client Servers - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to await `cliente.servidores` and patch the client where the bot is started";
}
