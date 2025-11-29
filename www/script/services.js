(function (APP) {
  APP.factory('Incubators', function ($rootScope) {
    var Incubators = {};
    Incubators.masterData = [
        {
            id: 1,
            name: "Mini Incubator",
            level: 'asset/img/incubators/Star1.png',
            level_name: 'LV 1',
            image_Source: 'asset/img/incubators/Lv1.png',
            imageSource: "asset/img/incubators/Lv.1.png",
            imageUrl: ['asset/img/incubators/Lv1Telur.png'],
            priceInDiamond: 2,
            durationInMinute: 240,
            durationText: '4 Hours',
            durationDetails: '04:00:00',
            characterPosibility: 'Common (No Eggcode)',
            characterPosibility_mini: {
                cp1: 'Common',
                cp2: '(no eggcode)'
            },
        },
        {
            id: 2,
            name: "Stone Incubator",
            level: 'asset/img/incubators/Star2.png',
            level_name: 'LV 2',
            image_Source: 'asset/img/incubators/Lv2.png',
            imageSource: "asset/img/incubators/Lv.2.png",
            imageUrl: ['asset/img/incubators/Lv2Telur.png'],
            priceInDiamond: 10,
            durationInMinute: 180,
            durationText: '3 Hours',
            durationDetails: '03:00:00',
            characterPosibility: 'Common'
        },
        {
            id: 3,
            name: "Lava Incubator",
            level: "asset/img/incubators/Star3.png",
            level_name: 'LV 3',
            image_Source: "asset/img/incubators/Lv3.png",
            imageSource: "asset/img/incubators/Lv.3.png",
            imageUrl: ['asset/img/incubators/Lv3Telur.png'],
            priceInDiamond: 20,
            durationInMinute: 120,
            durationText: '2 Hours',
            durationDetails: '02:00:00',
            characterPosibility: 'Common - Rare'
        },
        {
            id: 4,
            name: "Holy Incubator",
            level: "asset/img/incubators/Star4.png",
            level_name: 'LV 4',
            image_Source: "asset/img/incubators/Lv4.png",
            imageSource: "asset/img/incubators/Lv.4.png",
            imageUrl: ['asset/img/incubators/Lv4Telur.png'],
            priceInDiamond: 30,
            durationInMinute: 60,
            durationText: '1 Hours',
            durationDetails: '01:00:00',
            characterPosibility: 'Rare - Epic'
        },
        {
            id: 5,
            name: "Mighty Incubator",
            level: "asset/img/incubators/Star5.png",
            level_name: 'LV 5',
            image_Source: "asset/img/incubators/Lv5.png",
            imageSource: "asset/img/incubators/Lv.5.png",
            imageUrl: ['asset/img/incubators/Lv5Telur.png'],
            priceInDiamond: 50,
            durationInMinute: 15,
            durationText: '15 Minutes',
            durationDetails: '00:15:00',
            characterPosibility: 'Rare - Legend'

        }
    ];

    

    Incubators.getById = function (id) {
      var data = new izyObject('IncubatorBalance').getAll();
      for (var index in data) {
        var incubator = data[index];
        if (incubator.id == id) {
          return incubator;
        }
      }
      return false;
    };
    Incubators.purchaseIncubator = function (incubatorId, onSuccessCallback) {
      var incubator = this.getById(incubatorId);
      var playerInfo = izyObject('PlayerInfo').getOne();
      var incubatorTrans = {};
      var diamondTrans = {};

      incubatorTrans.transOn = Date.parse($rootScope.serverDate);
      incubatorTrans.transNo = md5(incubatorTrans.transOn);
      incubatorTrans.transType = 'buy';
      incubatorTrans.incubatorId = incubator.id;
      incubatorTrans.priceInDiamond = incubator.priceInDiamond;
      incubatorTrans.total = 1;
      izyObject('IncubatorTrans').store(incubatorTrans);

      diamondTrans.transOn = Date.parse($rootScope.serverDate);
      diamondTrans.transType = 'consume';
      diamondTrans.transTo = 'incubator';
      diamondTrans.total = incubatorTrans.priceInDiamond;
      diamondTrans.ref = incubatorTrans.transNo;
      izyObject('DiamondTrans').store(diamondTrans);

      incubator.playerHave += incubatorTrans.total;
      izyObject('IncubatorBalance').store(incubator);

      playerInfo.diamondBalance -= diamondTrans.total;
      izyObject('PlayerInfo').store(playerInfo);

      $rootScope.playerInfo = playerInfo;

      //-- after success doing all business, fire the callback function
      if (typeof onSuccessCallback == 'function') {
        onSuccessCallback();
      }
    };
    Incubators.getAll = function () {
      var listdata = new izyObject('IncubatorBalance').getAll();
      for (var i in listdata) {
        if (Number(listdata[i].playerHave) > 0) {
          listdata[i].isAvailable = true;
        } else {
          listdata[i].isAvailable = false;
        }
      }
      return listdata;
    }
    Incubators.startCountdownFreeIncubator = function () {
      var oneminute = 60 * 1000;
      var oneDay = 1000 * 60 * 60 * 24;
      var playerInfo = izyObject('PlayerInfo').getOne();
      var freeIncubator = {};

      freeIncubator.transOn = Date.parse($rootScope.serverDate);
      freeIncubator.transNo = md5(playerInfo.playerId + freeIncubator.transOn);
      freeIncubator.startOn = freeIncubator.transOn;
      freeIncubator.finishOn = freeIncubator.startOn + oneminute;

      playerInfo.freeIncubator = JSON.stringify(freeIncubator);
      izyObject('PlayerInfo').store(playerInfo);

      return freeIncubator;
    };
    Incubators.openFreeIncubator = function () {
      var playerInfo = izyObject('PlayerInfo').getOne();
      var freeIncubator = JSON.parse(playerInfo.freeIncubator);

      if (Number(freeIncubator.finishOn) < Date.parse($rootScope.serverdate)) {
        return;
      }

      var incubator = this.getById(1);
      var incubatorTrans = {};
      var diamondTrans = {};

      incubatorTrans.transOn = Date.parse($rootScope.serverDate);
      incubatorTrans.transNo = md5(playerInfo.playerId + incubatorTrans.transOn);
      incubatorTrans.transType = 'collect';
      incubatorTrans.incubatorId = incubator.id;
      incubatorTrans.priceInDiamond = 0;
      incubatorTrans.total = 1;
      izyObject('IncubatorTrans').store(incubatorTrans);

      incubator.playerHave += incubatorTrans.total;
      izyObject('IncubatorBalance').store(incubator);

      this.startCountdownFreeIncubator();

    };
    Incubators.fetchFreeIncubator = function () {
      var playerInfo = izyObject('PlayerInfo').getOne();
      var freeIncubator = (playerInfo.freeIncubator) ? JSON.parse(playerInfo.freeIncubator) : this.startCountdownFreeIncubator();
      var countdown = this.getTimeRemaining(freeIncubator.finishOn);


      if (Number(freeIncubator.finishOn) > Number(Date.parse($rootScope.serverDate))) {
        freeIncubator.isShowCountdown = true;
        freeIncubator.countdown = ('0' + countdown.hours).slice(-2) + ':' + ('0' + countdown.minutes).slice(-2) + ':' + ('0' + countdown.seconds).slice(-2);
      } else {
        freeIncubator.isShowCountdown = false;
        freeIncubator.countdown = '00:00:00';
      }

      return freeIncubator;
    };
    Incubators.setDummyData = function () {
     izyObject('IncubatorBalance').reset();

      var listObject = [{
        id: 1,
        playerHave: 10
      }, {
        id: 2,
        playerHave: 8
      }, {
        id: 3,
        playerHave: 4
      }, {
        id: 4,
        playerHave: 3
      }, {
        id: 5,
        playerHave: 2
      }];


      for (var index in this.masterData) {
        var incubator = this.masterData[index];
        incubator.playerHave = 0;
        if (incubator.id == 1) {
          //incubator.playerHave = 2;
        }

        izyObject('IncubatorBalance').store(incubator);
      }
    };

    Incubators.getTimeRemaining = function (endtime) {
      if ($rootScope.serverDate == 'undefined') {
        return;
      }
      var t = Date.parse(new Date(Number(endtime))) - Date.parse($rootScope.serverDate);
      var seconds = Math.floor((t / 1000) % 60);
      var minutes = Math.floor((t / 1000 / 60) % 60);
      var hours = Math.floor((t / (1000 * 60 * 60)) % 24);
      var days = Math.floor(t / (1000 * 60 * 60 * 24));
      return {
        'total': t,
        'days': days,
        'hours': hours,
        'minutes': minutes,
        'seconds': seconds
      };
    }
    return Incubators;
  });

  APP.factory('HatchingSlot', function ($rootScope) {
    var HatchingSlot = {};

    HatchingSlot.total = 6;
    HatchingSlot.emptyImageUrl = 'asset/img/incubators/emptyslot.png';
    HatchingSlot.lockedImageUrl = 'asset/img/incubators/lockedslot.png';

    HatchingSlot.getAvailableSlot = function () {
      var data = new izyObject('HatchingSlot').getAll();
      for (var index in data) {
        var obj = data[index];
        if (obj.isAvailable == 1) {
          return obj.id;
        }
      }
      return false;
    }

    HatchingSlot.masterData = [{
      id: 1,
      positionRow: 1,
      positionColumn: 1,
      isAvailable: 1,
      isEmpty: 1,
      activeIncubatorId: 0,
      hatchingStart: 0,
      hatchingDuration: 0,
      hatchingEnd: 0,
      isPurchased: 0,
      purchaseOn: 0,
      isFree: 1,
      imageToShow: '',
      isHatching: 0,
      price: 0,
      isFinishWithDiamond: 0
    }, {
      id: 2,
      positionRow: 1,
      positionColumn: 2,
      isAvailable: 1,
      isEmpty: 1,
      activeIncubatorId: 0,
      hatchingStart: 0,
      hatchingDuration: 0,
      hatchingEnd: 0,
      isPurchased: 0,
      purchaseOn: 0,
      isFree: 1,
      imageToShow: '',
      isHatching: 0,
      price: 0,
      isFinishWithDiamond: 0
    }, {
      id: 3,
      positionRow: 1,
      positionColumn: 3,
      isAvailable: 0,
      isEmpty: 1,
      activeIncubatorId: 0,
      hatchingStart: 0,
      hatchingDuration: 0,
      hatchingEnd: 0,
      isPurchased: 0,
      purchaseOn: 0,
      isFree: 0,
      imageToShow: '',
      isHatching: 0,
      price: 20,
      isFinishWithDiamond: 0
    }, {
      id: 4,
      positionRow: 2,
      positionColumn: 1,
      isAvailable: 0,
      isEmpty: 1,
      activeIncubatorId: 0,
      hatchingStart: 0,
      hatchingDuration: 0,
      hatchingEnd: 0,
      isPurchased: 0,
      purchaseOn: 0,
      isFree: 0,
      imageToShow: '',
      isHatching: 0,
      price: 30,
      isFinishWithDiamond: 0
    }, {
      id: 5,
      positionRow: 2,
      positionColumn: 2,
      isAvailable: 0,
      isEmpty: 1,
      activeIncubatorId: 0,
      hatchingStart: 0,
      hatchingDuration: 0,
      hatchingEnd: 0,
      isPurchased: 0,
      purchaseOn: 0,
      isFree: 0,
      imageToShow: '',
      isHatching: 0,
      price: 40,
      isFinishWithDiamond: 0
    }, {
      id: 6,
      positionRow: 2,
      positionColumn: 3,
      isAvailable: 0,
      isEmpty: 1,
      activeIncubatorId: 0,
      hatchingStart: 0,
      hatchingDuration: 0,
      hatchingEnd: 0,
      isPurchased: 0,
      purchaseOn: 0,
      isFree: 0,
      imageToShow: '',
      isHatching: 0,
      price: 50,
      isFinishWithDiamond: 0
    }];
    HatchingSlot.getAll = function () {
      var listdata = [];
      var slotData = new izyObject('HatchingSlot').getAll();
      for (var index in slotData) {
        var obj = slotData[index];

        if (obj.isHatching == 1) {
          var countdown = this.getTimeRemaining(obj.hatchingEnd);

          if (countdown.total >= 0) {
            var remainingDiamond = Math.ceil(countdown.total / 60 / 60 / 1000);

            obj.countDown = ('0' + countdown.hours).slice(-2) + ':' + ('0' + countdown.minutes).slice(-2) + ':' + ('0' + countdown.seconds).slice(-2);
            obj.buttonText = 'Finish Now ' + remainingDiamond + ' <i class="icon-diamond"><img src="asset/img/icon-diamond.png"></i>';
            obj.buttonAction = 'finishNow';
          } else {
            obj.countDown = '-';
            obj.buttonText = 'Open  Now !';
            obj.buttonAction = 'openNow';
          }
          if (obj.isFinishWithDiamond == 1) {
            obj.countDown = '-';
            obj.buttonText = 'Open Now !';
            obj.buttonAction = 'openNow';
          }

        } else {
          if (obj.isFree == 1 || obj.isPurchased == 1) {
            obj.imageToShow = this.emptyImageUrl;
            obj.countDown = '-';
            obj.buttonText = 'Empty Slot';
            obj.buttonAction = 'setPage';
          } else {
            obj.imageToShow = this.lockedImageUrl;
            obj.countDown = '-';
            obj.buttonText = 'Add Slot ' + obj.price + ' <i class="icon-diamond"><img src="asset/img/icon-diamond.png"></i>';
            obj.buttonAction = 'expandSlot';
          }
        }
        listdata.push(obj);
      }
      return listdata;
    }
    HatchingSlot.finishingSlot = function (slotId) {
      var slot = izyObject('HatchingSlot').get(slotId);
      var countdown = this.getTimeRemaining(slot.hatchingEnd);
      var remainingDiamond = Math.ceil(countdown.total / 60 / 60 / 1000);
      var obj = {};
      var playerInfo = izyObject('PlayerInfo').getOne();

      playerInfo.diamondBalance -= remainingDiamond;
      izyObject('PlayerInfo').store(playerInfo);

      slot.isFinishWithDiamond = 1;
      izyObject('HatchingSlot').store(slot);

      obj.hatchingTransId = slot.transId;
      obj.transOn = Date.parse($rootScope.serverDate);
      obj.amountDiamond = remainingDiamond;
      obj.hatchingStart = slot.hatchingStart;
      obj.hatchingEnd = slot.hatchingEnd;
      obj.hatchDiff = obj.hatchingEnd - obj.transOn;
      izyObject('HatchingWithDiamond').store(obj);

      $rootScope.playerInfo = playerInfo;
    }
    HatchingSlot.getById = function (id) {
      var listdata = this.getAll();
      for (var index in listdata) {
        var obj = listdata[index];
        if (obj.id == id) {
          return obj;
        }
      }
      return false;
    }
    HatchingSlot.addIncubatorToSlot = function (incubatorId, eggCode, callbackFunc) {
      var obj = {};
      var hatchingSlot = new izyObject('HatchingSlot').get(this.getAvailableSlot());
      var incubator = new izyObject('IncubatorBalance').get(incubatorId);
      var playerInfo = new izyObject('PlayerInfo').getOne();

      //-- # later this must be sent data to server, if connection error then restart app    



      //-- insert an HatchingEgg
      obj.playerId = playerInfo.playerId;
      obj.incubatorId = incubator.id;
      obj.slotId = hatchingSlot.id;
      obj.hatchStart = Date.parse($rootScope.serverDate);
      obj.hatchDuration = incubator.durationInMinute * 60 * 1000; //-- in miliseconds
      obj.hatchEnd = obj.hatchStart + obj.hatchDuration;
      obj.eggCode = eggCode;
      obj.transId = md5(obj.playerId + '-' + obj.incubatorId + '-' + obj.slotId + '-' + obj.eggCode + '-' + obj.hatchStart);
      izyObject('HatchingEgg').store(obj);


      //-- update slot
      hatchingSlot.isAvailable = 0;
      hatchingSlot.isEmpty = 0;

      hatchingSlot.activeIncubatorId = obj.incubatorId;
      hatchingSlot.eggCode = eggCode;

      hatchingSlot.hatchingStart = obj.hatchStart;
      hatchingSlot.hatchingDuration = obj.hatchDuration;
      hatchingSlot.hatchingEnd = obj.hatchEnd;
      hatchingSlot.imageToShow = incubator.imageUrl[0];
      hatchingSlot.isHatching = 1;
      hatchingSlot.isFinishWithDiamond = 0;
      izyObject('HatchingSlot').store(hatchingSlot);


      //-- update incubator
      incubator.playerHave -= 1;
      izyObject('IncubatorBalance').store(incubator);



      //-- after success doing all business, fire the callback function
      if (typeof callbackFunc == 'function') {
        callbackFunc();
      }



      //-- # add to local notification queue


    }
    HatchingSlot.purchaseSlot = function (slotId) {
      var slot = new izyObject('HatchingSlot').get(slotId);
      var playerInfo = izyObject('PlayerInfo').getOne();
      var obj = {};

      obj.transOn = Date.parse($rootScope.serverDate);
      obj.slotId = slot.id;
      obj.price = slot.price;
      izyObject('SlotPurchasing').store(obj);

      slot.isPurchased = 1;
      slot.isAvailable = 1;
      slot.isEmpty = 1;
      slot.activeIncubatorId = 0;
      slot.hatchingStart = 0;
      slot.hatchingDuration = 0;
      slot.hatchingEnd = 0;
      slot.imageToShow = '';
      slot.isHatching = 0;
      slot.isFinishWithDiamond = 0;
      slot.purchaseOn = obj.transOn;
      izyObject('HatchingSlot').store(slot);

      playerInfo.diamondBalance -= slot.price;
      izyObject('PlayerInfo').store(playerInfo);

      $rootScope.playerInfo = playerInfo;
    }
    HatchingSlot.openSlot = function (slotId) {
      //** dont forget to fetch up the parent code of egg **/
      var slot = this.getById(slotId);
      var hatchedChar = window.GameApp.CharServices.getCharFromIncubator(slot.activeIncubatorId, slot.eggCode);

      slot.isAvailable = 1;
      slot.isEmpty = 1;

      slot.activeIncubatorId = 0;
      slot.eggCode = '';


      slot.hatchingStart = 0;
      slot.hatchingDuration = 0;
      slot.hatchingEnd = 0;
      slot.imageToShow = '';
      slot.isHatching = 0;
      slot.isFinishWithDiamond = 0;
      izyObject('HatchingSlot').store(slot);

      return hatchedChar;

    };
    HatchingSlot.setDummyData = function () {
      var data = new izyObject('HatchingSlot').getAll();
      if (data.length > 0) {
        return;
      }

      for (var index in this.masterData) {
        var obj = this.masterData[index];

        izyObject('HatchingSlot').store(obj);
      }
    }
    HatchingSlot.getTimeRemaining = function (endtime) {
      if ($rootScope.serverDate == 'undefined') {
        return;
      }
      var t = Date.parse(new Date(Number(endtime))) - Date.parse($rootScope.serverDate);
      var seconds = Math.floor((t / 1000) % 60);
      var minutes = Math.floor((t / 1000 / 60) % 60);
      var hours = Math.floor((t / (1000 * 60 * 60)) % 24);
      var days = Math.floor(t / (1000 * 60 * 60 * 24));
      return {
        'total': t,
        'days': days,
        'hours': hours,
        'minutes': minutes,
        'seconds': seconds
      };
    };

    izyObject('HatchingSlot').reset();

    return HatchingSlot;
  });

  APP.factory('Character', function ($rootScope) {
    var Character = {};
    var oneDay = 1000 * 60 * 60 * 24;
    Character.masterData = [{
      id: 1,
      name: 'Char-1',
      speciality: 'none',
      lifetime: 86400000,
      lifetimeText: '1 day',
      image: 'asset/char/1.png'
    }];
  });

})(this.angular.module('gamesapp'));

(function (ng, $w, izyObject) {
  'use strict';

  function InventorySlot($rootScope) {
    var name = 'InventorySlot';
    var obj = this;

    function getDecor(id) {
      return $w.GameApp.IslandServices.getDecorItem(id);
    };

    obj.setDummyData = function () {
      izyObject('InventorySlot').reset();

      for (var i = 1; i <= 10; i++) {
        var invslot = {
          id: i,
          isEmpty: 1,
          isAvailable: 1,
          activeDecorId: 0,
          imageUrl: ['asset/img/icons/inventory_slot_empty.png', 'asset/img/icons/Locked.png']
        };
        izyObject('InventorySlot').store(invslot);
      }
      for (var j = 11; j <= 25; j++) {
        var invslot = {
          id: j,
          isEmpty: 1,
          isAvailable: 0,
          activeDecorId: 0,
          imageUrl: ['asset/img/icons/inventory_slot_empty.png', 'asset/img/icons/Locked.png']
        };
        izyObject('InventorySlot').store(invslot);
      }
    };
    obj.getAvailableSlot = function () {
      var list = obj.fetchAll();
      for (var idx in list) {
        var item = list[idx];
        if (item.isAvailable && item.isEmpty) {
          return item;
        }
      };
      return;
    };
    obj.addItem = function (decorId) {
      var slot = obj.getAvailableSlot();
      if (!slot) return;
      slot.isEmpty = 0;
      slot.activeDecorId = decorId;

      return izyObject(name).store(slot);
    };
    obj.fetchAll = function () {
      var list = izyObject('InventorySlot').getAll();
      list.forEach(function (item) {
        if (item.isAvailable) {
          item.image = item.imageUrl[0];
        } else {
          item.image = item.imageUrl[1];
        }
        if (!item.isEmpty) {
          var decor = getDecor(item.activeDecorId);
          item.image = decor.imageUrl[0];
        }
      });

      return (list).sort(sortById);
    };
    obj.getSlot = function (id) {
      return izyObject(name).get(id);
    };
    obj.getTotalAvailableSlot = function () {
      var counter = 0;
      var list = izyObject('InventorySlot').getAll();
      for (var i = 0; i < list.length; i++) {
        if (list[i].isAvailable) {
          counter += 1;
        }
      }
      return counter;

    };
    obj.save = function (slot) {
      return izyObject(name).store(slot);
    };
    obj.getTotalItemInSlot = function () {
      var counter = 0;
      var list = izyObject('InventorySlot').getAll();
      for (var i = 0; i < list.length; i++) {
        if (!list[i].isEmpty) {
          counter += 1;
        }
      }
      return counter;
    };
    obj.purchaseFiveSlot = function (callbackFn) {
      var list = izyObject('InventorySlot').getAll(),
          totalAvailableSlot = obj.getTotalAvailableSlot(),
          fiveItemToPurchase = [],
          counter = 0;

      if (totalAvailableSlot >= list.length) return;

      for (var i = 0; i < list.length; i++) {
        if (counter === 5) break;

        if (!list[i].isAvailable) {
          list[i].isAvailable = 1;
          fiveItemToPurchase.push(list[i]);
          counter += 1;
        }
      }

      izyObject(name).storeAll(fiveItemToPurchase);

      if (typeof (callbackFn) === 'function') {
        callbackFn();
      }

      console.log('purchasing 5 slots');
    };

    return obj;
  }

  function AppService($ionicLoading, $interval, $http, $rootScope,
      Incubators, HatchingSlot, PlayerInfo, InventorySlot) {
    var AppService = {};
    var dateProcesInterval;
    var backgroundProcessInterval;
    var settings = new izyObject('settings').getOne();
    var callbackFunc;

    AppService.incubators = Incubators;
    AppService.hatchingSlot = HatchingSlot;
    AppService.playerInfo = PlayerInfo;
    AppService.inventorySlot = InventorySlot;

    AppService.serverDate = new Date();

    AppService.runServerTime = function () {

    }


    AppService.initApp = function (listenerFunc) {
      callbackFunc = listenerFunc;
      var timeOfServer = Date.parse(new Date());

      dateProcesInterval = $interval(function () {
        timeOfServer += 1000;
        AppService.serverdate = new Date(timeOfServer);
        $rootScope.serverDate = AppService.serverdate;
        $rootScope.$broadcast('serverdate-tick', AppService.serverdate);

        window.GameApp.serverDate = $rootScope.serverDate;

        var event = new CustomEvent('serverdatetick', {
          detail: function () {
            return $w.GameApp.serverDate;
          },
          bubbles: true,
          cancelable: true
        });
        $w.dispatchEvent(event);

      }, 1000);

      PlayerInfo.setDummyData();
      HatchingSlot.setDummyData();
      Incubators.setDummyData();
      InventorySlot.setDummyData();

      timerTick = true;
      //$ionicLoading.show();
      //$http.post(globalVar.baseUrl + '/api/start-service', data, config).then(onSuccess, onFailed).finally(onFinally);
    }


    return AppService;
  };

  function PlayerInfo($rootScope, Incubators) {
    var PlayerInfo = {};

    PlayerInfo.setDummyData = function () {
      var obj = new izyObject('PlayerInfo').getOne();
      if (true) {
        obj.playerId = 'GM';
        obj.diamondBalance = 100000;
        obj.coinBalance = 100000;
        obj.currentEnvirontment = 1;
        obj.enviPoint = 0;
        obj.totalChars = 0;
        obj.maxPopulation = 10;

        izyObject('PlayerInfo').store(obj);

        //var diamondTrans = {};
        //diamondTrans.transOn = Date.parse($rootScope.serverDate);
        //diamondTrans.transType = 'collect';
        //diamondTrans.transTo = 'self';
        //diamondTrans.transFrom = 'none';
        //diamondTrans.total = 100000;
        //diamondTrans.ref = 'test';
        //izyObject('DiamondTrans').store(diamondTrans);

        //var coinTrans = {};
        //coinTrans.transOn = Date.parse($rootScope.serverDate);
        //coinTrans.transType = 'collect';
        //coinTrans.transTo = 'self';
        //coinTrans.transFrom = 'none';
        //coinTrans.total = 100000;
        //coinTrans.ref = 'test';
        //izyObject('CoinTrans').store(coinTrans);
      }

      
      $rootScope.playerInfo = obj;
      return obj;
    }

    return PlayerInfo;
  };

  ng.module('gamesapp').factory('InventorySlot', ['$rootScope', InventorySlot]);
  ng.module('gamesapp').factory('PlayerInfo', ['$rootScope', 'Incubators', PlayerInfo]);
  ng.module('gamesapp').factory('AppService', ['$ionicLoading', '$interval', '$http', '$rootScope', 'Incubators',
      'HatchingSlot', 'PlayerInfo', 'InventorySlot', AppService
  ]);
})(angular, this, this.izyObject);