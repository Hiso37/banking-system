"use strict";

var utils   = require("./utils");
var Account = require("./BankAccount");

function CreditAccount(ownerName, creditLimit, interestRate) {
    Account.call(this, ownerName, 0);
    this.creditLimit  = creditLimit  || 10000;
    this.interestRate = interestRate || 0.02;
    this.debt         = 0;
    this.accountType  = "credit";
}

CreditAccount.prototype = Object.create(Account.prototype);
CreditAccount.prototype.constructor = CreditAccount;

CreditAccount.prototype.withdraw = function (amount, callback) {
    var self = this;
    setTimeout(function () {
        if (self.isBlocked) {
            return callback(new Error("Credit account is blocked."));
        }
        var available = self.balance + (self.creditLimit - self.debt);
        if (amount > available) {
            return callback(new Error(
                "Limit exceeded. Available: " + utils.format(available)
            ));
        }
        if (amount <= self.balance) {
            self.balance -= amount;
        } else {
            self.debt   += amount - self.balance;
            self.balance = 0;
        }
        self._recordTransaction("withdrawal", amount, "Expense (credit)");
        callback(null, self.debt);
    }, 100);
};

CreditAccount.prototype.repay = function (amount, callback) {
    var self = this;
    setTimeout(function () {
        if (amount <= 0) {
            return callback(new Error("Repayment amount must be > 0."));
        }
        if (amount >= self.debt) {
            self.balance += amount - self.debt;
            self.debt     = 0;
        } else {
            self.debt -= amount;
        }
        self._recordTransaction("payment", amount, "Credit repayment");
        callback(null, self.debt);
    }, 100);
};

CreditAccount.prototype.chargeInterest = function (callback) {
    var self = this;
    setTimeout(function () {
        if (self.debt === 0) { return callback(null, 0); }
        var charge = parseFloat((self.debt * self.interestRate).toFixed(2));
        self.debt += charge;
        self._recordTransaction(
            "interest", charge,
            "Credit interest (" + (self.interestRate * 100).toFixed(1) + "%/mo)"
        );
        callback(null, charge);
    }, 150);
};

CreditAccount.prototype.getStatement = function () {
    return Account.prototype.getStatement.call(this).replace("Rate: ...\n");
        .replace(
            "Limit:   " + utils.format(this.creditLimit) + "\n" +
            "Debt:    " + utils.format(this.debt) + "\n" +
            "Rate:    " + (this.interestRate * 100).toFixed(1) + "%/mo\n");
};

module.exports = CreditAccount;