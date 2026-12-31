import { MongoClient } from 'mongodb';

if (!process.env.MONGODB_URI) {
    console.error('❌ [MongoDB] Missing MONGODB_URI environment variable');
    throw new Error('Missing MONGODB_URI environment variable');
}

const uri = process.env.MONGODB_URI;
let client: MongoClient;
let clientPromise: Promise<MongoClient>;

declare global {
    var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const connectWithLogging = async (mongoClient: MongoClient, envLabel: string) => {
    console.log(`⏳ [MongoDB] Connecting to database (${envLabel})...`);

    try {
        const connectedClient = await mongoClient.connect();
        // Uses the DB name from your MONGODB_URI (or falls back to MONGODB_DB if set)
        const db = process.env.MONGODB_DB
            ? connectedClient.db(process.env.MONGODB_DB)
            : connectedClient.db();

        const collections = await db.listCollections({}, { nameOnly: true }).toArray();
        const collectionNames = collections.map((c) => c.name).join(', ') || 'none';

        console.log(
            `✅ [MongoDB] Connected (${envLabel}) | DB: "${db.databaseName}" | Collections: [${collectionNames}]`
        );

        return connectedClient;
    } catch (err) {
        console.error(`❌ [MongoDB] Connection failed (${envLabel}):`, err);
        throw err;
    }
};

if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
        client = new MongoClient(uri);
        global._mongoClientPromise = connectWithLogging(client, 'development');
    } else {
        console.log('♻️ [MongoDB] Reusing cached connection (development)');
    }
    clientPromise = global._mongoClientPromise;
} else {
    client = new MongoClient(uri);
    clientPromise = connectWithLogging(client, 'production');
}

export default clientPromise;
