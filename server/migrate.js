const mongoose = require("mongoose");
require("dotenv").config();

async function migrate() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const db = mongoose.connection.db;
    const collection = db.collection("entries");

    const docs = await collection.find({}).toArray();
    console.log(`Found ${docs.length} documents to migrate`);

    let migrated = 0;

    for (const doc of docs) {
        // Skip if already migrated (expenses contains objects, not strings)
        if (doc.expenses?.length > 0 && typeof doc.expenses[0] === "object") {
            console.log(`Skipping already migrated doc: ${doc._id}`);
            continue;
        }

        const expenses = (doc.expenses || []).map((amt, i) => ({
            amount: Number(amt) || 0,
            date: doc.expenseDates?.[i] && doc.expenseDates[i] !== "N/A"
                ? new Date(doc.expenseDates[i])
                : null,
            type: doc.expenseTypes?.[i] || "",
            category: doc.expenseCategories?.[i] || ""
        }));

        await collection.updateOne(
            { _id: doc._id },
            {
                $set: { expenses },
                $unset: { expenseDates: "", expenseTypes: "", expenseCategories: "" }
            }
        );

        migrated++;
    }

    console.log(`Migration complete. Migrated ${migrated} documents.`);
    await mongoose.disconnect();
}

migrate().catch(err => {
    console.error("Migration failed:", err);
    process.exit(1);
});
