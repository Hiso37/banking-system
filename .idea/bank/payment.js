"use strict";

var utils = require("./utils");

function payment(type, amount, note) {
    this.id        = utils.customerID();
    this.type      = type;
    this.amount    = amount;
    this.note      = note || "";
    this.createdAt = utils.timestamp();
}

payment.prototype.toString = function () {
    return "[" + this.createdAt + "] " +
        this.type.toUpperCase() + " | " +
        utils.format(this.amount) +
        (this.note ? " (" + this.note + ")" : "");
};

module.exports = payment;