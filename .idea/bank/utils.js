"use strict";

function customerID() {
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    var prefix = "";
    var suffix = "";
    var i;
    for (i = 0; i < 3; i++) {
        prefix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    for (i = 0; i < 10; i++) {
        suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return prefix + "-" + suffix;
}

function format(amount, currency) {
    currency = currency || "EUR";
    return amount.toFixed(2) + " " + currency;
}

function timestamp() {
    return new Date().toISOString();
}