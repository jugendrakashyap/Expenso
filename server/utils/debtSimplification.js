const simplifyDebts = (balances) => {
    // balances is an object like: { userId1: 500, userId2: -300, userId3: -200 }
    // Positive means they are owed money (creditor). Negative means they owe money (debtor).

    let debtors = [];
    let creditors = [];

    // Separate into debtors and creditors
    for (const [user, amount] of Object.entries(balances)) {
        if (amount < -0.01) debtors.push({ user, amount: Math.abs(amount) });
        else if (amount > 0.01) creditors.push({ user, amount });
    }

    // Sort both arrays descending by amount for a greedy approach
    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    let transactions = [];
    let i = 0; // debtors index
    let j = 0; // creditors index

    while (i < debtors.length && j < creditors.length) {
        let debtor = debtors[i];
        let creditor = creditors[j];

        // The settlement amount is the minimum of what the debtor owes and the creditor is owed
        let settlementAmount = Math.min(debtor.amount, creditor.amount);

        // Round to 2 decimal places (representing Rupees and Paise)
        settlementAmount = Math.round(settlementAmount * 100) / 100;

        transactions.push({
            from: debtor.user,
            to: creditor.user,
            amount: settlementAmount
        });

        // Update the remaining balances
        debtor.amount -= settlementAmount;
        creditor.amount -= settlementAmount;

        // Move to the next person if their balance is settled
        if (debtor.amount < 0.01) i++;
        if (creditor.amount < 0.01) j++;
    }

    return transactions;
};

module.exports = { simplifyDebts };
