(function EggBusiness(q) {
  var eb = {};
  eb.setup = function (params) { };
  
  q.GameApp.EggBussiness = eb;
})(this);

(function EggController($w, ng, $) {
  'use strict';

  ng.module('gamesapp').controller('EggCtrl',
    ['$scope', '$ionicLoading', '$ionicModal', '$ionicPopup', '$rootScope', 'AppService', 'Incubators', 'HatchingSlot',
      function ($scope, $ionicLoading, $ionicModal, $ionicPopup, $rootScope, AppService, Incubators, HatchingSlot) {


    //-- declaration default object
    $scope.data = {};
    $scope.eggCode = null;
    $scope.incubators = Incubators.getAll();
    $scope.numberOfSlot = 2;
    $scope.activeIncubatorId = 0;
    $scope.activeIncubator = {};
    $scope.detailIncubatorPopup = {};
    $scope.hatchingSlot = AppService.hatchingSlot.getAll();
    $scope.freeIncubator = {};
    $scope.myPopup = {};
    $scope.isCanHatching = false;

    $scope.setPage = function (index) {
      if ($("#eggTab-" + index).hasClass('active')) {
        return;
      }
      $('.eggPageContent').hide();
      $('#eggPage-' + index).fadeIn('fast');

      $('#eggPageNav li').removeClass('active');
      $("#eggTab-" + index).addClass('active');

    };
    $scope.onSubmitEggInput = function () {
      $scope.eggCode = $scope.data.eggCode;
      $ionicLoading.show();
      window.setTimeout(function () {
        $ionicLoading.hide();
        $scope.processCode();
      }, 1000);
      $scope.myPopup.close();
    };
    $scope.enterCode = function () {
      $scope.data.eggCode = null;

      $scope.myPopup = $ionicPopup.show({
        title: 'Enter Code',
        templateUrl: 'templates/popup-input-code.html?',
        scope: $scope
      });

      $scope.myPopup.then(function (result) {
        if (result) {
          $scope.eggCode = result;
          $ionicLoading.show();
          window.setTimeout(function () {
            $ionicLoading.hide();
            $scope.processCode();
          }, 1000);
        }

      });
    };
    $scope.scanning = function () {
      var options = {
        "preferFrontCamera": false, // iOS and Android
        "showFlipCameraButton": false, // iOS and Android
        "prompt": "Place a barcode inside the scan area", // supported on Android only
        "formats": "QR_CODE,PDF_417", // default: all but PDF_417 and RSS_EXPANDED
        "orientation": "portrait" // Android only (portrait|landscape), default unset so it rotates with the device
      };

      function onError(error) {
        //alert("Scanning failed: " + error);
      }

      function onSuccess(result) {
        /*alert("We got a barcode\n" +
         "Result: " + result.text + "\n" +
         "Format: " + result.format + "\n" +
         "Cancelled: " + result.cancelled);*/
        if (result.cancelled) {
          return;
        }
        $scope.eggCode = result.text;
        $scope.myPopup.close();
        $scope.processCode();
      }
      $w.cordova.plugins.barcodeScanner.scan(onSuccess, onError, options);
    };
    $scope.processCode = function () {
      //-- validate code to server
      $ionicLoading.show();
      $ionicLoading.hide();

      //-- execute if success
      $('#egg-fill').slideDown();
      $('#inputCodeButton').hide();
      $('#cancelCodeButton').show();

      $ionicLoading.show({
        template: '<div style="">Choose your incubator ...</div>',
        noBackdrop: true
      });
      window.setTimeout(function () {
        $ionicLoading.hide();
        $scope.activateAvailableIncubator();
      }, 2000);
    };
    $scope.onCancelCode = function () {
      $('#egg-fill').slideUp();
      $('#inputCodeButton').show();
      $('#cancelCodeButton').hide();

      //-- reset the input text
      $scope.eggCode = null;
      $('.incubators').removeClass('blinking animated');
      window.setTimeout(function () {
        $('.incubators').addClass('animated');
      }, 1000);

    };
    $scope.resetProcessEggIncubator = function () {
      $('#egg-fill').slideUp();
      $('#inputCodeButton').show();
      $('#cancelCodeButton').hide();

      $scope.incubators = Incubators.getAll();

      $scope.eggCode = null;
      $scope.isCanHatching = false;
      $('.incubators').removeClass('blinking');
    };
    $scope.onHatchingEgg = function () {
      if ($scope.validateSlot() === false) {
        return;
      }

      if ($scope.validateBalanceOfIncubator() === false) {
        return;
      }

      HatchingSlot.addIncubatorToSlot($scope.activeIncubator.id, $scope.eggCode, function () {
        $scope.incubators = Incubators.getAll();
        $scope.resetProcessEggIncubator();
      });
      $scope.hatchingSlot = AppService.hatchingSlot.getAll();
      $scope.setPage(2);
      $scope.myPopup.close();
    };
    $scope.playEggAnimation = function () {
      $('#egg-fill').removeClass().addClass('shake animated').one('webkitAnimationEnd mozAnimationEnd MSAnimationEnd oanimationend animationend', function () {
        $(this).removeClass();
      });
    };
    $scope.activateAvailableIncubator = function () {
      $scope.incubators = Incubators.getAll();
      $('.incubators').removeClass('blinking');

      //-- inject this to increase performance
      $ionicLoading.show();
      window.setTimeout(function () {
        $w.GameApp.Animations.stop();
        $w.GameApp.Animations.reload(function () { $ionicLoading.hide() });
      }, 1000);


      if ($scope.eggCode === null) {
        return;
      }
      var activeList = [], i, obj;
      $scope.incubators.forEach(function (obj) {
        if (obj.isAvailable === true) {
          activeList.push(obj.id);
          $('#incubator-lv-' + obj.id + '-wrapper').addClass('blinking');
        }
      });

      if (activeList.length > 0) {
        for (var i in activeList) {
          window.setTimeout(function () {
            //console.log(obj.id); 
            $('#incubator-lv-' + activeList[i] + '-wrapper').addClass('blinking');
          }, 1000);
        }
      }


      // console.log(activeList);
    }
    $scope.validateSlot = function () {
      if (HatchingSlot.getAvailableSlot() == false) {
        $ionicPopup.alert({
          title: 'Alert',
          template: 'There is no availble slot.'
        });
        return false;
      }

      return true;
    }
    $scope.validateBalanceOfIncubator = function () {
      var incubator = new izyObject('IncubatorBalance').get($scope.activeIncubator.id);

      if (parseInt(incubator.playerHave) <= 0) {
        $ionicPopup.alert({
          title: 'Alert',
          template: 'You dont have enough incubutor, try another or buy more.'
        });
        return false;
      }
      return true;
    }
    $scope.finishNowIncubatorSlot = function (slotId) {
      //-- # validate the player's diamond enough or not
      var listdata = AppService.hatchingSlot.getAll();
      var slot = {};
      for (var i in listdata) {
        if (slotId == listdata[i].id) {
          slot = listdata[i];
        }
      }
      var countdown = AppService.hatchingSlot.getTimeRemaining(slot.hatchingEnd);
      var remainingDiamond = Math.ceil(countdown.total / 60 / 60 / 1000);
      var playerInfo = new izyObject('PlayerInfo').getOne();
      if (playerInfo.diamondBalance < remainingDiamond) {
        $ionicPopup.alert({
          title: 'Alert',
          template: 'You dont have enough diamond.'
        });
        return;
      }

      $ionicPopup.confirm({
        title: 'Confirmation',
        template: 'Are you sure want to finish this incubator with ' + remainingDiamond + ' diamonds ?'
      }).then(function (res) {
        if (res) {
          AppService.hatchingSlot.finishingSlot(slotId);
        }
      });
    }
    $scope.openFinishedIncubator = function (slotId) {
      //-- validate if population full cannot open incubator
      var _playerInfo = window.izyObject('PlayerInfo').getOne();
      var _playerChars = window.GameApp.CharServices.getPlayerChars();
      if (_playerInfo.maxPopulation < _playerChars.length + 1) {
        $ionicPopup.alert({ title: 'Alert', template: 'You already reach max population. Please expand your island.' });
        return false;
      }

      //-- open incubator, make available slot, then show result of the char
      $scope.hatchedChar = {};//-- for normalize data
      $w.gmLoading.show();
      $scope.resetProcessEggIncubator();
      var hatchedChar = AppService.hatchingSlot.openSlot(slotId);
      window.setTimeout(function () {
        $scope.openDetailChar(hatchedChar, function () {
          $w.gmLoading.hide();
          refreshGlobalPlayerInfo();
        });
      }, 1000);
      function refreshGlobalPlayerInfo() {
        _playerInfo = $w.izyObject('PlayerInfo').getOne();
        $rootScope.playerInfo = _playerInfo;
      };


    };
    $scope.expandSlot = function (slotId) {
      var slot = new izyObject('HatchingSlot').get(slotId);
      var playerInfo = new izyObject('PlayerInfo').getOne();
      if (playerInfo.diamondBalance < slot.price) {
        var alertPopup = $ionicPopup.alert({
          title: 'Alert',
          template: 'You dont have enough diamond to buy this slot.'
        });
        return;
      }

      $scope.myPopup = $ionicPopup.confirm({
        title: 'Confirmation',
        template: 'Are you sure want to expand this slot ?'
      }).then(function (res) {
        if (res) {
          AppService.hatchingSlot.purchaseSlot(slotId);
        }
      });
    };

    $scope.actionButtonIncubatorSlot = function (slotId) {
      var listdata = AppService.hatchingSlot.getAll();
      var slot = {};
      for (var i in listdata) {
        if (slotId == listdata[i].id) {
          slot = listdata[i];
        }
      }

      switch (slot.buttonAction) {
        case 'finishNow':
          $scope.finishNowIncubatorSlot(slotId);
          break;
        case 'openNow':
          $scope.openFinishedIncubator(slotId);
          break;
        case 'expandSlot':
          $scope.expandSlot(slotId);
          break;
        case 'setPage':
          $scope.setPage(1);
          break;
      }
    };

    $scope.openDetailIncubatorPopup_mini = function (incubatorId) {
        $scope.activeIncubator = new izyObject('IncubatorBalance').get(incubatorId);

        if (Number($scope.activeIncubator.playerHave) > 0 && $scope.eggCode != null) {
            $scope.isCanHatching = true;
        } else {
            $scope.isCanHatching = false;
        }
        $scope.myPopup = $ionicPopup.show({
            title: $scope.activeIncubator.name,
            templateUrl: 'templates/popup-detail-incubator-mini.html',
            scope: $scope,
            onTap: function (e) {
                return true;
            }
        });
        //-- buy incubator
        $scope.myPopup.then(function (result) {
            if (result) {
                $scope.onPurchaseIncubator();
            }
        });
    };

    $scope.openDetailIncubatorPopup = function (incubatorId) {
      $scope.activeIncubator = new izyObject('IncubatorBalance').get(incubatorId);

      if (Number($scope.activeIncubator.playerHave) > 0 && $scope.eggCode != null) {
        $scope.isCanHatching = true;
      } else {
        $scope.isCanHatching = false;
      }
      $scope.myPopup = $ionicPopup.show({
        title: $scope.activeIncubator.name,
        templateUrl: 'templates/popup-detail-incubator.html',
        scope: $scope,
        onTap: function (e) {
            return true;
        }
      });

      //-- buy incubator
      $scope.myPopup.then(function (result) {
        if (result) {
          $scope.onPurchaseIncubator();
        }
      });
    };
    $scope.onPurchaseIncubator = function () {
      //-- validation if diamond enough of not
      var incubator = new izyObject('IncubatorBalance').get($scope.activeIncubator.id);
      var playerInfo = new izyObject('PlayerInfo').getOne();
      $rootScope.playerInfo = playerInfo;
      if (incubator.priceInDiamond > playerInfo.diamondBalance) {
        $ionicPopup.alert({
          title: 'Alert',
          template: 'You dont have enough diamonds.'
        });
        return;
      }

      AppService.incubators.purchaseIncubator($scope.activeIncubator.id);
      $scope.activateAvailableIncubator();

    }

    $scope.openFreeIncubator = function () {
      $ionicLoading.show();
      AppService.incubators.openFreeIncubator();
      $scope.activateAvailableIncubator();
      window.setTimeout(function () {
        $ionicLoading.hide();
        $ionicLoading.show({
          template: "You get one mini incubator.",
          duration: 2000,
          noBackdrop: true
        });
      }, 1000);

    }

    $scope.onSumitNickname = function () {
      var nickname = $scope.data.nickname;
      
      $w.GameApp.CharServices.updatePlayerCharNickname($scope.hatchedChar, nickname);
      //console.log($w.GameApp.CharServices.PlayerChars);
      $scope.closeDetailChar();
    };

    //--# popup business
    $ionicModal.fromTemplateUrl('templates/popup-detail-character.html', {
      scope: $scope,
      animation: 'slide-in-up',
      backdropClickToClose: false,
      hardwareBackButtonClose: false
    }).then(function (modal) {
      $scope.detailCharPopup = modal;
      //$scope.detailCharPopup.show();
    });
    $scope.openDetailChar = function (hatchedChar, callback) {
      //-- fetch data by incubatorId
      $scope.hatchedChar = hatchedChar;
      //console.log(hatchedChar);
      $scope.data.nickname = hatchedChar.nickname;
      var downloadingImage = new Image();
      downloadingImage.onload = function () {
        var imgSrc = this.src;
        $scope.detailCharPopup.show();
        $('#hatchedCharImg').attr('src', imgSrc);
        callback();
      };
      downloadingImage.src = hatchedChar.infoImage;  
    };
    $scope.closeDetailChar = function () {
      $scope.detailCharPopup.hide();
    }
    //--#


    //-- fire once at startup
    $rootScope.$on('serverdate-tick', function (event, data) {
      $scope.hatchingSlot = AppService.hatchingSlot.getAll();
      $scope.freeIncubator = AppService.incubators.fetchFreeIncubator();
      //console.log($scope.freeIncubator);
    });
    
    Incubators.setDummyData();
    //$scope.setPage(2);

  }]);
})(this, angular, jQuery);