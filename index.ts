import { App } from './config/app';
import Settings from './lib/Settings';
/*import { connect } from './database'*/

async function main() {
    console.log('Settings ::::::::::', Settings.prod);
    const app = new App(Settings.bakendPort);
    await app.listen();
}

main();
