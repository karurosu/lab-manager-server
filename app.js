var express = require('express');
var path = require('path');
var favicon = require('serve-favicon');
var logger = require('morgan');
var cookieParser = require('cookie-parser');
var bodyParser = require('body-parser');

var clients = require('./routes/clients');
var hosts = require('./routes/hosts');
var reservations = require('./routes/reservation');
var automatic = require('./modules/automatic');

var app = express();

app.use(logger('dev'));
app.use(bodyParser.json(true));

app.use('/client', clients);
app.use('/host', hosts);
app.use('/reservation', reservations);

var storage = require('./modules/storage');
storage.new("host");
storage.new("client");
storage.new("session");
storage.new("reservation");

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  var err = new Error('Not Found');
  err.status = 404;
  next(err);
});

// error handlers

// development error handler
// will print stacktrace
if (app.get('env') === 'development') {
  app.use(function(err, req, res, next) {
    res.status(err.status || 500);
    res.send('error:'+err.message);
  });
}

// production error handler
// no stacktraces leaked to user
app.use(function(err, req, res, next) {
  res.status(err.status || 500);
  res.send('error:'+err.message);
});

setInterval(automatic.runStep, automatic.interval+100);

module.exports = app;
