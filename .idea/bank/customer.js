"use strict";

var utils = require("./utils");

function Customer(firstName, lastName, passport) {
    this.id        = utils.customerID();
    this.firstName = firstName;
    this.lastName  = lastName;
    this.passport  = passport;
    this.accounts  = [];
    this.createdAt = utils.timestamp();
}

Customer.prototype.getFullName = function () {
    return this.firstName + " " + this.lastName;
};

Customer.prototype.addAccount = function (account) {
    this.accounts.push(account);
};

Customer.prototype.removeAccount = function (accountId) {
    var before = this.accounts.length;
    this.accounts = this.accounts.filter(function (a) { return a.id !== accountId; });
    return this.accounts.length < before;
};

Customer.prototype.findAccount = function (accountId) {
    var found = null;
    this.accounts.forEach(function (a) { if (a.id === accountId) { found = a; } });
    return found;
};

Customer.prototype.getTotalBalance = function () {
    var total = 0;
    this.accounts.forEach(function (a) { total += a.balance; });
    return total;
};

Customer.prototype.getSummary = function () {
    return [
        " CUSTOMER ",
        "ID:       " + this.id,
        "Name:     " + this.getFullName(),
        "Passport: " + this.passport,
        "Accounts: " + this.accounts.length,
        "Total Balance:  " + utils.format(this.getTotalBalance()),
    ].join("\n");
};

module.exports = Customer;