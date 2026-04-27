import { MongoClient } from 'mongodb';
import config from './config.js';

function isAuthenticationError(error) {
    return error?.code === 18 || /Authentication failed/i.test(error?.message ?? '')
}

async function connect(dbURL) {
        const dbClient = new MongoClient(dbURL);

        const db = dbClient.db(config.dbName);
        await db.command({ ping: 1 })
        const dbUsers = db.collection(config.collection);

        console.log(`Connected to the database using ${dbURL}`);

        return { collections: { dbUsers }, dbClient };
}

async function getDb() {
    try {
        const { collections, dbClient } = await connect(config.dbURL);
        return { collections, dbClient };
    } catch (error) {
        if (!isAuthenticationError(error) || config.dbURL === config.dbURLNoAuth) {
            throw error
        }

        console.warn('Mongo authentication failed, retrying without credentials...')
        const { collections, dbClient } = await connect(config.dbURLNoAuth);
        return { collections, dbClient };
    }
}

export {
    getDb
}
