"use strict";

var utils       = require("./utils");
var payment = require("./payment");

function Account(ownerName, initialBalance) {
    this.id           = utils.customerID();
    this.ownerName    = ownerName;
    this.balance      = initialBalance || 0;
    this.transactions = [];
    this.isBlocked    = false;
    this.accountType  = "basic";
    this.createdAt    = utils.timestamp();
}

Account.prototype._recordTransaction = function (type, amount, note) {
    var tx = new payment(type, amount, note);
    this.transactions.push(tx);
    return tx;
};

Account.prototype.deposit = function (amount, callback) {
    var self = this;

    setTimeout(function () {
        if (self.isBlocked) {
            return callback(new Error("Account " + self.id + " - blocked."));
        }
        if (typeof amount !== "number" || amount <= 0) {
            return callback(new Error("Deposit amount must be more than 0."));
        }
        self.balance += amount;
        self._recordTransaction("deposit", amount, "Deposit");
        callback(null, self.balance);
    }, 100);
};

Account.prototype.withdraw = function (amount, callback) {
    var self = this;
    setTimeout(function () {
        if (self.isBlocked) {
            return callback(new Error("Account " + self.id + " - blocked."));
        }
        if (typeof amount !== "number" || amount <= 0) {
            return callback(new Error("Withdrawal amount must be more than 0."));
        }
        if (amount > self.balance) {
            return callback(new Error(
                "Insufficient funds. Balance: " + utils.format(self.balance)
            ));
        }
        self.balance -= amount;
        self._recordTransaction("withdrawal", amount, "Withdrawal");
        callback(null, self.balance);
    }, 100);
};

Account.prototype.getStatement = function () {
    var lines = [
        " STATEMENT: " + this.accountType.toUpperCase(),
        "ID:      " + this.id,
        "Owner:   " + this.ownerName,
        "Balance: " + utils.format(this.balance),
        "Status:  " + (this.isBlocked ? "BLOCKED" : "Active"),
    ];
    if (this.transactions.length === 0) {
        lines.push("  (no transactions)");
    } else {
        this.transactions.forEach(function (tx) { lines.push("  " + tx.toString()); });
    }
    return lines.join("\n");
};

Account.prototype.block   = function () { this.isBlocked = true;  };
Account.prototype.unblock = function () { this.isBlocked = false; };
Account.prototype.freeze = function(reason) {
    this.isBlocked  = true;
    this.blockedAt  = utils.timestamp();
    this.blockReason = reason || "No reason given";
};

module.exports = Account;