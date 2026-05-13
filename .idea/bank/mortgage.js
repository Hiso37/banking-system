"use strict";

var utils   = require("./utils");
var Account = require("./BankAccount");

function MortgageAccount(ownerName, loanAmount, annualRate, termMonths) {
    Account.call(this, ownerName, 0);
    this.loanAmount    = loanAmount;
    this.annualRate    = annualRate  || 0.10;
    this.termMonths    = termMonths  || 240;
    this.remainingDebt = loanAmount;
    this.monthsPaid    = 0;
    this.accountType   = "mortgage";

    // M = P * r * (1 + r)^n / ((1 + r)^n - 1)

    var r = annualRate / 12;
    var n = termMonths;
    this.monthlyPayment = parseFloat(
        (loanAmount * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1)).toFixed(2)
    );
}

MortgageAccount.prototype = Object.create(Account.prototype);
MortgageAccount.prototype.constructor = MortgageAccount;

MortgageAccount.prototype.makePayment = function (callback) {
    var self = this;
    setTimeout(function () {
        if (self.isBlocked) {
            return callback(new Error("Mortgage account is blocked."));
        }
        if (self.remainingDebt <= 0) {
            return callback(new Error("Mortgage is already fully paid off."));
        }
        var r             = self.annualRate / 12;
        var interestPart  = parseFloat((self.remainingDebt * r).toFixed(2));
        var principalPart = parseFloat(
            Math.min(self.monthlyPayment - interestPart, self.remainingDebt).toFixed(2)
        );
        var totalPaid     = interestPart + principalPart;

        self.remainingDebt = parseFloat((self.remainingDebt - principalPart).toFixed(2));
        self.monthsPaid   += 1;

        self._recordTransaction(
            "payment", totalPaid,
            "Payment #" + self.monthsPaid +
            " (principal: " + utils.format(principalPart) +
            ", interest: "  + utils.format(interestPart) + ")"
        );

        callback(null, {
            payment:       totalPaid,
            principalPart: principalPart,
            interestPart:  interestPart,
            remainingDebt: self.remainingDebt,
            monthsPaid:    self.monthsPaid
        });
    }, 150);
};

MortgageAccount.prototype.deposit = function (amount, callback) {
    setTimeout(function () {
        callback(new Error("Mortgage: use makePayment() to submit payments."));
    }, 50);
};

MortgageAccount.prototype.withdraw = function (amount, callback) {
    setTimeout(function () {
        callback(new Error("Withdrawals from a mortgage account are not allowed."));
    }, 50);
};

MortgageAccount.prototype.getStatement = function () {
    var paid = parseFloat((this.loanAmount - this.remainingDebt).toFixed(2));
    return Account.prototype.getStatement.call(this).replace("Rate: ...\n");
        .replace(
            "Loan:       " + utils.format(this.loanAmount) + "\n" +
            "Remaining:  " + utils.format(this.remainingDebt) + "\n" +
            "Paid off:   " + utils.format(paid) + "\n" +
            "Monthly:    " + utils.format(this.monthlyPayment) + "\n" +
            "Progress:   " + this.monthsPaid + "/" + this.termMonths + " mo.\n" +
            "Rate:       " + (this.annualRate * 100).toFixed(1) + "% p.a.\n");
};

module.exports = MortgageAccount;