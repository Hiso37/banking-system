"use strict";

var utils   = require("./utils");
var Account = require("./BankAccount");

function DepositAccount(ownerName, initialBalance, annualRate, termDays) {
    Account.call(this, ownerName, initialBalance);
    this.annualRate      = annualRate || 0.12;
    this.termDays        = termDays   || 365;
    this.openedAt        = new Date();
    this.maturityDate    = new Date(this.openedAt.getTime() + termDays * 86400000);
    this.isMature        = false;
    this.accruedInterest = 0;
    this.accountType     = "deposit";
}

DepositAccount.prototype = Object.create(Account.prototype);
DepositAccount.prototype.constructor = DepositAccount;

DepositAccount.prototype.accrueInterest = function (daysElapsed, callback) {
    var self = this;
    setTimeout(function () {
        if (self.isBlocked) {
            return callback(new Error("Deposit account is blocked."));
        }
        var dailyRate = self.annualRate / 365;
        var interest  = parseFloat((self.balance * dailyRate * daysElapsed).toFixed(2));
        self.accruedInterest += interest;

        if (daysElapsed >= self.termDays) {
            self.isMature  = true;
            self.balance  += self.accruedInterest;
            self._recordTransaction(
                "interest", self.accruedInterest,
                "Final accrual (term matured)"
            );
            var total        = self.accruedInterest;
            self.accruedInterest = 0;
            return callback(null, { interest: total, mature: true });
        }

        self._recordTransaction(
            "interest", interest,
            "Interim accrual for " + daysElapsed + " days"
        );
        callback(null, { interest: interest, mature: false });
    }, 150);
};

DepositAccount.prototype.closeEarly = function (callback) {
    var self = this;
    setTimeout(function () {
        if (self.isMature) {
            return callback(null, { balance: self.balance, penalty: 0 });
        }
        var penalty      = self.accruedInterest;
        self.accruedInterest = 0;
        self._recordTransaction("penalty", penalty, "Early closure penalty");
        callback(null, { balance: self.balance, penalty: penalty });
    }, 100);
};

DepositAccount.prototype.withdraw = function (amount, callback) {
    var self = this;
    setTimeout(function () {
        if (!self.isMature) {
            return callback(new Error(
                "Deposit has not matured yet. Use closeEarly() for early withdrawal."
            ));
        }
        Account.prototype.withdraw.call(self, amount, callback);
    }, 50);
};

DepositAccount.prototype.getStatement = function () {
    return Account.prototype.getStatement.call(this).replace("Rate: ...\n");
        .replace(
            "Rate:     " + (this.annualRate * 100).toFixed(1) + "% p.a.\n" +
            "Term:     " + this.termDays + " days\n" +
            "Accrued:  " + utils.format(this.accruedInterest) + " (pending)\n" +
            "State:    " + (this.isMature ? "Matured" : "Active") + "\n");
};

module.exports = DepositAccount;