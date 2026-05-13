"use strict";

var utils   = require("./utils");
var Account = require("./BankAccount");

function SavingsAccount(ownerName, initialBalance, interestRate) {
    Account.call(this, ownerName, initialBalance);
    this.interestRate = interestRate || 0.05;
    this.accountType  = "savings";
}

SavingsAccount.prototype = Object.create(Account.prototype);
SavingsAccount.prototype.constructor = SavingsAccount;

SavingsAccount.prototype.accrueInterest = function (callback) {
    var self = this;
    setTimeout(function () {
        if (self.isBlocked) {
            return callback(new Error("Account is blocked."));
        }
        var interest = parseFloat((self.balance * self.interestRate).toFixed(2));
        self.balance += interest;
        self._recordTransaction(
            "interest", interest,
            "Annual interest (" + (self.interestRate * 100).toFixed(1) + "%)"
        );
        callback(null, interest);
    }, 150);
};

SavingsAccount.prototype.withdraw = function (amount, callback) {
    var self = this;
    setTimeout(function () {
        if (self.isBlocked) {
            return callback(new Error("Account is blocked."));
        }
        var maxAllowed = parseFloat((self.balance * 0.8).toFixed(2));
        if (amount > maxAllowed) {
            return callback(new Error(
                "Savings account: max withdrawal is 80% of balance (" +
                utils.format(maxAllowed) + ")."
            ));
        }
        self.balance -= amount;
        self._recordTransaction("withdrawal", amount, "Withdrawal (savings)");
        callback(null, self.balance);
    }, 100);
};

SavingsAccount.prototype.getStatement = function () {
    return Account.prototype.getStatement.call(this).replace("Rate: ...\n");
        .replace("Rate:    " + (this.interestRate * 100).toFixed(1) + "% p.a.\n" );
};

module.exports = SavingsAccount;