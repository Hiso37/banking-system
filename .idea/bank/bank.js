"use strict";

var utils          = require("./utils");
var Customer       = require("./customer");
var Account        = require("./BankAccount");
var SavingsAccount = require("./savings");
var CreditAccount  = require("./credit");
var MortgageAccount = require("./mortgage");
var DepositAccount = require("./deposit");

function Bank(name, country) {
    this.vault = initialCapital || 0;
    this.name      = name;
    this.country   = country;
    this.customers = [];
    this.createdAt = utils.timestamp();
}

Bank.prototype.payInterest = function(account, amount) {
    if (this.vault < amount) throw new Error("Bank is insolvent.");
    this.vault -= amount;
    account.balance += amount;
};

Bank.prototype.registerCustomer = function (firstName, lastName, passport) {
    var duplicate = false;
    this.customers.forEach(function (c) {
        if (c.passport === passport) { duplicate = true; }
    });
    if (duplicate) {
        throw new Error("A customer with passport " + passport + " already exists.");
    }
    var customer = new Customer(firstName, lastName, passport);
    this.customers.push(customer);
    return customer;
};

Bank.prototype.findCustomer = function (customerId) {
    var found = null;
    this.customers.forEach(function (c) { if (c.id === customerId) { found = c; } });
    return found;
};

Bank.prototype.removeCustomer = function (customerId) {
    var before = this.customers.length;
    this.customers = this.customers.filter(function (c) { return c.id !== customerId; });
    return this.customers.length < before;
};

Bank.prototype.openAccount = function (customerId, accountType, options) {
    var customer = this.findCustomer(customerId);
    if (!customer) {
        throw new Error("Customer not found: " + customerId);
    }

    var existing = customer.accounts.filter(function (a) {
        return a.accountType === accountType;
    });
    if (accountType === "mortgage" && existing.length >= 1) {
        throw new Error("Customer already has a mortgage.");
    }

    options = options || {};
    var name = customer.getFullName();
    var account;

    if (accountType === "savings") {
        account = new SavingsAccount(name, options.balance || 0, options.interestRate || 0.05);

    } else if (accountType === "credit") {
        account = new CreditAccount(name, options.creditLimit || 1000, options.interestRate || 0.02);

    } else if (accountType === "mortgage") {
        if (!options.loanAmount) {
            throw new Error("loanAmount is required for a mortgage account.");
        }
        account = new MortgageAccount(
            name, options.loanAmount,
            options.annualRate || 0.10,
            options.termMonths || 240
        );

    } else if (accountType === "deposit") {
        account = new DepositAccount(
            name,
            options.balance    || 0,
            options.annualRate || 0.12,
            options.termDays   || 365
        );

    } else {
        account = new Account(name, options.balance || 0);
    }

    customer.addAccount(account);
    return account;
};


// Transfer between accounts — chained async callbacks with automatic rollback.

Bank.prototype.transfer = function (fromAccount, toAccount, amount, callback) {
    fromAccount.withdraw(amount, function (err) {
        if (err) {
            return callback(new Error("Transfer: withdrawal failed - " + err.message));
        }
        toAccount.deposit(amount, function (err2) {
            if (err2) {
                fromAccount.deposit(amount, function () {
                    callback(new Error("Transfer: deposit failed - " + err2.message));
                });
                return;
            }
            var txFrom = fromAccount.transactions[fromAccount.transactions.length - 1];
            var txTo   = toAccount.transactions[toAccount.transactions.length - 1];
            txFrom.note = "Transfer -> " + toAccount.id;
            txTo.note   = "Transfer <- " + fromAccount.id;

            callback(null, {
                from: fromAccount.id, to: toAccount.id,
                amount: amount, time: utils.timestamp()
            });
        });
    });
};

this.auditLog = [];

Bank.prototype._log = function(action, fromId, toId, amount) {
    this.auditLog.push({
        time: utils.timestamp(),
        action: action,
        from: fromId,
        to: toId,
        amount: amount
    });
};

Bank.prototype.getTotalAssets = function () {
    var total = 0;
    this.customers.forEach(function (c) {
        c.accounts.forEach(function (a) { total += a.balance; });
    });
    return total;
};

Bank.prototype.getReport = function () {
    var self = this;
    return [
        "╔══════════════════════════════════╗",
        "║  BANK:      " + self.name,
        "║  Country:   " + self.country,
        "║  Customers: " + self.customers.length,
        "║  Assets:    " + utils.format(self.getTotalAssets()),
        "╚══════════════════════════════════╝"
    ].join("\n");
};

module.exports = Bank;