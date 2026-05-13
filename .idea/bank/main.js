"use strict";

var utils = require("./utils");
var Bank  = require("./bank");

(function demo() {
    console.log("\nSTARTING SYSTEM\n");

    var bank = new Bank("SNB", "Switzerland", 0);

    // Register customers

    var N1 = bank.registerCustomer("Name1",   "Surname1", "AA123456");
    var N2   = bank.registerCustomer("Name2",   "Surname2",    "AB654321");
    var N3 = bank.registerCustomer("Name3",   "Surname3","AC111222");
    var N4  = bank.registerCustomer("Name4",    "Surname4",  "AD999000");

    var N1Basic    = bank.openAccount(N1.id, "basic",    { balance: 5000 });
    var N1Savings  = bank.openAccount(N1.id, "savings",  { balance: 20000, interestRate: 0.07 });
    var N1Deposit  = bank.openAccount(N1.id, "deposit",  { balance: 50000, annualRate: 0.14, termDays: 90 });
    var N2Credit     = bank.openAccount(N2.id,   "credit",   { creditLimit: 15000, interestRate: 0.025 });
    var N3Mortgage = bank.openAccount(N3.id, "mortgage", { loanAmount: 1000000, annualRate: 0.09, termMonths: 300 });
    var N4Basic     = bank.openAccount(N4.id,  "basic",    { balance: 8000 });

    console.log(bank.getReport());

    // BASIC: deposit

    console.log("\n [BASIC] Name1 Surname1 deposits 300 EUR...");
    N1Basic.deposit(300, function (err, bal) {
        if (err) { return console.error("  ERROR:", err.message); }
        console.log("  Balance: " + utils.format(bal));
    });

    // SAVINGS: accrue interest

    console.log("\n [SAVINGS] Accruing 7% interest on Name1 Surname1 savings account...");
    N1Savings.accrueInterest(function (err, interest) {
        if (err) { return console.error("  ERROR:", err.message); }
        console.log("  Accrued: " + utils.format(interest) +
            " Balance: " + utils.format(N1Savings.balance));
    });

    // SAVINGS: try to withdraw more than 80%

    console.log("\n [SAVINGS] Attempting to withdraw 90% of balance (over allowed limit)...");
    N1Savings.withdraw(19000, function (err) {
        if (err) { console.log("  Expected error: " + err.message); }
    });

    // CREDIT: withdraw -> charge interest -> repay

    console.log("\n [CREDIT] Name2 Surname2 withdraws 1000 EUR on credit...");
    N2Credit.withdraw(1000, function (err, debt) {
        if (err) { return console.error("  ERROR:", err.message); }
        console.log("  Debt: " + utils.format(debt));

        N2Credit.chargeInterest(function (err2, charge) {
            if (err2) { return console.error("  ERROR:", err2.message); }
            console.log("  Interest charged: " + utils.format(charge) +
                " Total debt: " + utils.format(N2Credit.debt));

            console.log("\n [CREDIT] Name2 Surname2 repays 543 EUR...");
            N2Credit.repay(543, function (err3, remaining) {
                if (err3) { return console.error("  ERROR:", err3.message); }
                console.log("  Remaining debt: " + utils.format(remaining));
            });
        });
    });

    // MORTGAGE: three monthly payments (nested callbacks)

    console.log("\n [MORTGAGE] Name3 Surname3 makes 3 mortgage payments...");
    N3Mortgage.makePayment(function (err, info) {
        if (err) { return console.error("  ERROR:", err.message); }
        console.log("  Payment #" + info.monthsPaid +
            " Principal: " + utils.format(info.principalPart) +
            " Interest: " + utils.format(info.interestPart) +
            " Remaining: " + utils.format(info.remainingDebt));

        N3Mortgage.makePayment(function (err2, info2) {
            if (err2) { return console.error("  ERROR:", err2.message); }
            console.log("  Payment #" + info2.monthsPaid +
                " Principal: " + utils.format(info2.principalPart) +
                " Interest: " + utils.format(info2.interestPart) +
                " Remaining: " + utils.format(info2.remainingDebt));

            N3Mortgage.makePayment(function (err3, info3) {
                if (err3) { return console.error("  ERROR:", err3.message); }
                console.log("  Payment #" + info3.monthsPaid +
                    " Remaining: " + utils.format(info3.remainingDebt));
            });
        });
    });

    // DEPOSIT: interim accrual -> try to withdraw → early closure

    console.log("\n [DEPOSIT] Accruing interest for 30 days...");
    N1Deposit.accrueInterest(30, function (err, result) {
        if (err) { return console.error("  ERROR:", err.message); }
        console.log("  Accrued: " + utils.format(result.interest) +
            (result.mature ? " (term matured)" : " (interim)"));
    });

    console.log("\n [DEPOSIT] Attempting to withdraw before term ends...");
    N1Deposit.withdraw(1000, function (err) {
        if (err) { console.log("  Expected error: " + err.message); }
    });

    console.log("\n [DEPOSIT] Name1 Surname1 closes deposit early (penalty applies)...");
    N1Deposit.closeEarly(function (err, result) {
        if (err) { return console.error("  ERROR:", err.message); }
        console.log("  Balance: " + utils.format(result.balance) +
            " Penalty (lost interest): " + utils.format(result.penalty));
    });

    // TRANSFER: between accounts (callback chain)

    console.log("\n [TRANSFER] Name1 Surname1 transfers 321,32 EUR to Name4 Surname4...");
    bank.transfer(N1Basic, N4Basic, 321.32, function (err, result) {
        if (err) { return console.error("  ERROR:", err.message); }
        console.log("  Done: " + utils.format(result.amount) + result.time);

        // After transfer — block account

        console.log("\n Blocking Name1 Surname1 account...");
        N1Basic.block();
        N1Basic.deposit(100, function (err2) {
            if (err2) { console.log("  Expected error: " + err2.message); }
            aliceBasic.unblock();
            console.log("  Account unblocked.");
        });
    });

    // Final statements after all async operations complete

    setTimeout(function () {
        console.log("\n\n FINAL STATEMENTS \n");
        console.log(N1Basic.getStatement());
        console.log(N1Savings.getStatement());
        console.log(N1Deposit.getStatement());
        console.log(N2Credit.getStatement());
        console.log(N3Mortgage.getStatement());
        console.log(N4Basic.getStatement());

        console.log("\n CUSTOMER SUMMARIES \n");
        [N1, N2, N3, N4].forEach(function (c) { console.log(c.getSummary()); });

        console.log("\n BANK REPORT \n");
        console.log(bank.getReport());
    }, 1200);

})();