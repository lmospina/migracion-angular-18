import { App } from './config/app';
import { Server } from './lib/Hosts';
/*import { connect } from './database'*/

async function main() {
    const app = new App(Server.bakendPort);
    await app.listen();
}

main();
