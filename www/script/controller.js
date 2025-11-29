(function CharController(w, angular) {
  'use strict';

  var renderer, stage, spineData, spineChar;
  var resources = w.PIXI.loader.resources;
  var activeIndexAnimation = 0;

  function initializeAnimation() {
    var canvas = w.document.getElementById('rendererActiveChar');
    var gameWidth = $(canvas).width();
    var gameHeight = $(canvas).height();
    var posX = $(canvas).width();
    var posY = $(canvas).height();
    var rendererOptions = {
      antialiasing: false,
      transparent: true,
      resolution: w.devicePixelRatio,
      autoResize: true,
      view: canvas
    };
    //console.log(gameHeight, gameWidth);

    renderer = new PIXI.autoDetectRenderer(gameWidth, gameHeight, rendererOptions, posX, posY);
    //renderer.width = gameWidth;
    //renderer.height = gameHeight;
    renderer.posX = posX;
    renderer.posY = posY;

    renderer.plugins.interaction.destroy();

    stage = new PIXI.Container();



    function animate() {
      requestAnimationFrame(animate);

      renderer.render(stage);
    }
    animate();
  };
  function changeAnimationStyle() {
    activeIndexAnimation++;
    if (activeIndexAnimation > (spineData.animations.length - 1)) {
      activeIndexAnimation = 0;
    }
    spineChar.state.setAnimationByName(0, spineData.animations[activeIndexAnimation].name, true);
  };
  function renderActiveCharAnimation(charID) {
    var _charID = charID;
    var pos = [];
    pos[0] = {};
    pos[1] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[2] = { x: renderer.posX / 3, y: renderer.posY / 6 };
    pos[3] = { x: renderer.posX / 4, y: renderer.posY / 6 };
    pos[4] = { x: renderer.posX / 4, y: renderer.posY / 6 };
    pos[5] = { x: renderer.posX / 3, y: renderer.posY / 7 };
    pos[6] = { x: renderer.posX / 3, y: renderer.posY / 7 };
    pos[7] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[8] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[9] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[10] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[11] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[12] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[13] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[14] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[15] = { x: renderer.posX / 5, y: renderer.posY / 7 };
    pos[16] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[17] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[18] = { x: renderer.posX / 3, y: renderer.posY / 7 };
    pos[19] = { x: renderer.posX / 4, y: renderer.posY / 7 };
    pos[20] = { x: renderer.posX / 4, y: renderer.posY / 3 };

    stage.destroy();
    stage = new PIXI.Container();
    spineData = resources['char_' + _charID].spineData;

    // instantiate the spine animation
    spineChar = new PIXI.spine.Spine(spineData);
    spineChar.skeleton.setToSetupPose();
    spineChar.update(0);
    spineChar.autoUpdate = true;

    // create a container for the spine animation and add the animation to it
    var spineCharCage = new PIXI.Container();
    spineCharCage.addChild(spineChar);

    // measure the spine animation and position it inside its container to align it to the origin
    var localRect = spineChar.getLocalBounds();
    spineChar.position.set(-localRect.x, -localRect.y);

    // now we can scale, position and rotate the container as any other display object
    var scale = Math.min(((renderer.width) *0.7) / spineCharCage.width, ((renderer.height) * 0.7) / spineCharCage.height);
    scale = scale / w.devicePixelRatio;
    spineCharCage.scale.set(scale, scale);
    spineCharCage.position.x = pos[_charID].x;
    spineCharCage.position.y = pos[_charID].y;


    // add the container to the stage
    stage.addChild(spineCharCage);

    // once position and scaled, set the animation to play
    spineChar.state.setAnimationByName(0, spineData.animations[0].name, true);

    activeIndexAnimation = 0;
  };

  angular.module('gamesapp').controller('CharCtrl', ['$scope', function ($scope) {
    $scope.activeChar = {};
    $scope.charData = [];
    $scope.dataToView = [];
    $scope.changeAnimationStyle = changeAnimationStyle;

    function getCharByClass(classType) {
      var data = $scope.charData;
      var outputList = [];
      for (var i in data) {
        var char = data[i];
        if (char.type == classType) {
          outputList.push(char);
        }
      }
      return outputList.sort(w.sortById);
    };
    function getChar(charId) {
      for (var i in $scope.charData) {
        if ($scope.charData[i].id == charId) {
          return $scope.charData[i];
        }
      }
      return {};
    };

    function bindingDataToView(arrayData) {
        var _data = [];
        var outputArray = [];
        var totalColumnPerRow = 5;
        var rowIdx = 0;

        _data = arrayData;

        var row = [];
        for (var i = 0; i < _data.length; i++) {
            if (i % totalColumnPerRow === 0 && i !== 0) {
                rowIdx++;
            }
            if (!outputArray[rowIdx]) {
                outputArray[rowIdx] = {};
                outputArray[rowIdx].dataColumn = [];
            }
            outputArray[rowIdx].dataColumn.push(_data[i]);
        };

        //-- normalisasi data
        for (var j = 0; j < outputArray.length; j++) {
            var dataRow = outputArray[j];
            var numberOfColumn = dataRow.dataColumn.length;

            if (numberOfColumn < totalColumnPerRow) {
                for (var k = numberOfColumn; k < totalColumnPerRow; k++) {
                    var obj = {};
                    dataRow.dataColumn.push(obj);
                }
            }
        }

        return outputArray;
    };

    $scope.fetchChar = function (classChar) {
      var _classChar = String(classChar).toUpperCase();
      var dataToView = [];

      if (_classChar === 'ALL') {
        dataToView = $scope.charData;
      } else {
        dataToView = getCharByClass(_classChar);
      }

      $scope.setActiveChar(dataToView[0].id);
      $scope.dataToView = bindingDataToView(dataToView);

      $('#charPageNav li').removeClass('active')
      $("#charTab-" + classChar).addClass('active');
    };
    $scope.setActiveChar = function (charId) {
      renderActiveCharAnimation(charId);
      $scope.activeChar = getChar(charId);

      $('.charWrapper').removeClass('blinking');
      $('#charWrapper' + charId).addClass('blinking');
      w.setTimeout(function () {
        $('#charWrapper' + charId).addClass('blinking');
      }, 250);
    };

    //-- fire when everthing is ready, like $(document).ready();
    w.addEventListener('gameappready', function () {
      $scope.charData = w.GameApp.JsonData.characters;
      $scope.fetchChar('ALL');
    });
  }]);

  //-- fire once when ready
  w.addEventListener('gameappready', function () {
    initializeAnimation();
    renderActiveCharAnimation(1);
    //$('.playSound').on('touchstart', function () {
    //  w.GameApp.Sounds.select().play();
    //});
  });
})(this, angular);

(function ShareController($w, ng, $, kjua) {
  'use strict'
  function creareQRCode(charCode) {
    //var playerChar = $w.GameApp.CharServices.getPlayerCharById(playerCharId);
    var qrcode = kjua({
      // render method: 'canvas' or 'image'
      render: 'canvas',

      // render pixel-perfect lines
      crisp: true,

      // minimum version: 1..40
      minVersion: 1,

      // error correction level: 'L', 'M', 'Q' or 'H'
      ecLevel: 'H',

      // size in pixel
      size: 100,

      // pixel-ratio, null for devicePixelRatio
      ratio: null,

      // code color
      fill: '#f8931f',

      // background color
      back: '#ffffe3',

      // content
      text: charCode,

      // roundend corners in pc: 0..100
      rounded: 0,

      // quiet zone in modules
      quiet: 0,

      // modes: 'plain', 'label' or 'image'
      mode: 'plain',

      // label/image size and pos in pc: 0..100
      mSize: 20,
      mPosX: 50,
      mPosY: 50,

      // label
      label: charCode,
      fontname: 'sans',
      fontcolor: '#000',

      // image element
      image: null
    });
    return qrcode;
  };
  function shareSocmed() {


  };

  angular.module('gamesapp').controller('ShareCtrl', ['$scope', '$rootScope', function ShareCtrl($scope, $rootScope) {
    var renderer;
    renderer = new PIXI.autoDetectRenderer(250, 250, {
      antialiasing: false,
      transparent: true,
      resolution: window.devicePixelRatio,
      autoResize: true,
    }, true);
    $('#shareRenderer').html(renderer.view);
    renderer.view.addEventListener('tap', $scope.showCharList);

    function fetchPlayerChars() {
      $('#shareCharList').fadeOut('fast');
      var data = $w.GameApp.CharServices.getEnviPlayerChar($scope.selectedIsland.id);
      var shareChars = [];
      for (var i = 0; i < 10; i++) {
        var _char = data[i] || { nickname: '-' };
        shareChars.push(_char);
      }
      $scope.shareChars = shareChars;
      $('#shareCharList').fadeIn('fast');
    };

    function renderQRCode(_char) {
      var char = Object(_char);
      var textCode = 'NO CODE';
      var stage = new PIXI.Container();
      var bg = new PIXI.Sprite(PIXI.loader.resources.qrcodeTemplate.texture);



      if (char.isWithCode == 1) {
        var qrcode = creareQRCode(char.code);
        var texture = PIXI.Texture.fromCanvas(qrcode);
        var spriteQRCode = new PIXI.Sprite(texture);

        spriteQRCode.position.set(200, 195);
        bg.addChild(spriteQRCode);

        textCode = String(char.code).trim();
      }


      var textSpriteCode = new PIXI.Text(textCode, {
        fontSize: '28px',
        fill: 0xffffff,
        align: 'center',

        fontWeight: 'bolder'
      });
      textSpriteCode.position.set(((bg.width - textSpriteCode.width) / 2), 469);
      bg.addChild(textSpriteCode);


      var expired = new Date(char.lifeEnd),
          day = expired.getDate(),
          month = expired.getMonth() + 1,
          year = expired.getFullYear(),
          hour = expired.getHours(),
          minute = expired.getMinutes();

      day = (String(day).length == 1) ? '0' + day : day;
      month = (String(month).length == 1) ? '0' + month : month,
      minute = (String(minute).length == 1) ? '0' + minute : minute,
      hour = (String(hour).length == 1) ? '0' + hour : hour;


      //var textExpired = 'Expired : ' + day + ' ' + month + ' ' + year;

      var expiredDateText = new PIXI.Text(day + '.' + month + '.' + year,
        { fontSize: '16px', fill: 0xef5725, align: 'center', fontWeight: 'bolder' });
      expiredDateText.position.x = ((bg.width - expiredDateText.width) / 2);
      expiredDateText.position.y = 534;
      bg.addChild(expiredDateText);

      var expiredTimeText = new PIXI.Text(hour + ' : ' + minute,
        { fontSize: '16px', fill: 0xef5725, align: 'center', fontWeight: 'bolder' });
      expiredTimeText.position.x = 305;
      expiredTimeText.position.y = 512;
      bg.addChild(expiredTimeText);


      bg.width = 250;
      bg.height = 250;
      stage.addChild(bg);

      renderer.render(stage);


      //var imgEncoded = renderer.view.toDataURL("image/png", 1);
      //var a = document.createElement('img');
      //a.src = imgEncoded;
      //document.getElementById('socmedIconWrapper').appendChild(a);
    }

    $scope.selectedIsland = {};
    $scope.shareChars = [];
    $scope.changeIsland = function () {
      var nextID = $scope.selectedIsland.id + 1;
      if (nextID > $w.GameApp.JsonData.island.length) {
        nextID = 1;
      }
      $scope.selectedIsland = $w.GameApp.IslandServices.getIsland(nextID);
      fetchPlayerChars();
    };

    $rootScope.refreshSharePlayerChars = fetchPlayerChars;

    $scope.isDisplayCode = false;
    $scope.setPage = function (index) {

      if ($("#shareTab-" + index).hasClass('active')) {
        return;
      }
      $('.sharePageContent').hide();
      $('#sharePage-' + index).fadeIn('fast');

      $('#sharePageNav li').removeClass('active');
      $("#shareTab-" + index).addClass('active');
    };
    $scope.showEggCode = function (charCode) {
      if (typeof (charCode) == 'undefined') {
        return;
      }
      var char = (function () {
        var data = $w.GameApp.CharServices.getPlayerChars();
        for (var i = 0; i < data.length; i++) {
          if (String(data[i].code).toUpperCase() === String(charCode).toUpperCase()) {
            return data[i];
          }
        }
      })();

      renderQRCode(char);

      $scope.isDisplayCode = true;
    };
    $scope.showCharList = function () {
      $scope.isDisplayCode = false;
    };

    $scope.sharetoFb = function () {
      function successCallback() { };
      function errorCallback() {
        alert('Cannot share with facebook app');
      };
      function fileOrFileArray() {
        var imgEncoded = renderer.view.toDataURL("image/png", 1);
        return imgEncoded;
      };
      function url() {
        return 'http://hatchmarket.id';
      };
      function message() {
        return 'Hello hatcher';
      };
      if (window.plugins && window.plugins.socialsharing && $scope.isDisplayCode) {
        window.plugins.socialsharing.shareViaFacebook(message(), fileOrFileArray(), url(), successCallback, errorCallback);
      }

    };
    $scope.sharetoIg = function () {
      function successCallback() { };
      function errorCallback() { };
      function fileOrFileArray() {
        var imgEncoded = renderer.view.toDataURL("image/png", 1);
        return imgEncoded;
      };
      function message() {
        return 'Hello hatcher';
      };
      if (window.plugins && window.plugins.socialsharing && $scope.isDisplayCode) {
        window.plugins.socialsharing.shareViaInstagram(message(), fileOrFileArray(), successCallback, errorCallback);
      }
    };
    $scope.sharetoTwit = function () {
      function successCallback() { };
      function errorCallback() { };
      function fileOrFileArray() {
        var imgEncoded = renderer.view.toDataURL("image/png", 1);
        return imgEncoded;
      };
      function message() {
        return 'Hello hatcher';
      };
      if (window.plugins && window.plugins.socialsharing && $scope.isDisplayCode) {
        window.plugins.socialsharing.shareViaTwitter(message(), fileOrFileArray(), successCallback, errorCallback);
      }
    };
    $scope.sharetoWa = function () {
      function successCallback() { };
      function errorCallback() { };
      function fileOrFileArray() {
        var imgEncoded = renderer.view.toDataURL("image/png", 1);
        return imgEncoded;
      };
      function url() {
        return 'http://hatchmarket.id';
      };
      function message() {
        return 'Hello hatcher';
      };
      if (window.plugins && window.plugins.socialsharing && $scope.isDisplayCode) {
        window.plugins.socialsharing.shareViaWhatsApp(message(), fileOrFileArray(), url(), successCallback, errorCallback);
      }
    };
    $scope.shareVia = function () {
      function successCallback() { };
      function errorCallback() { };
      function fileOrFileArray() {
        var imgEncoded = renderer.view.toDataURL("image/png", 1);
        return imgEncoded;
      };
      function url() {
        return 'http://hatchmarket.id';
      };
      function message() {
        return 'Hello hatcher';
      };
      function subject() { return 'Hatch Market ID' };
      if (window.plugins && window.plugins.socialsharing && $scope.isDisplayCode) {
        window.plugins.socialsharing.share(message(), subject(), fileOrFileArray(), url(), successCallback, errorCallback);
      }

    };
    $scope.saveThis = function () {
      /** Process the type1 base64 string **/
      var myBaseString = renderer.view.toDataURL("image/png", 1);

      // Split the base64 string in data and contentType
      var block = myBaseString.split(";");
      // Get the content type
      var dataType = block[0].split(":")[1];// In this case "image/png"
      // get the real base64 content of the file
      var realData = block[1].split(",")[1];// In this case "iVBORw0KGg...."

      // The path where the file will be created
      var folderpath = cordova.file.externalRootDirectory || "file:///storage/emulated/0/";
      // The name of your file, note that you need to know if is .png,.jpeg etc
      var filename = Date.parse(new Date()) + ".png";

      if (window.plugins && window.plugins.socialsharing && $scope.isDisplayCode) {
        $w.savebase64AsImageFile(folderpath, filename, realData, dataType);
      }
    };

    //-- run once
    $w.addEventListener('gameappready', function () {
      $scope.selectedIsland = $w.GameApp.IslandServices.getIsland(1);
      fetchPlayerChars();

      //renderQRCode({ code: '12345678', isWithCode: 1, lifeEnd: Date.parse(new Date()) });
      //$scope.isDisplayCode = true;

    });

  }
  ]);

})(this, this.angular, this.jQuery, this.kjua);

(function ShopController($w, ng, $) {
  'use strict';
  function ShopCtrl($scope, $ionicModal, $ionicPopup, AppService) { // pengaturan untuk shop: diamonds, incubator, dan best deal.
    //-- declaration default object
    $scope.clickedIncubator = {};
    $scope.detailIncubatorShopPopupCoin = {};
    $scope.detailIncubatorShopPopup = {};
    $scope.shopItem = [
      'com.sepuluhmultindo.hatchmarket.10_diamond',
      'com.sepuluhmultindo.hatchmarket.30_diamond',
      'com.sepuluhmultindo.hatchmarket.50_diamond',
      'com.sepuluhmultindo.hatchmarket.70_diamond',
      'com.sepuluhmultindo.hatchmarket.150_diamond',
      'com.sepuluhmultindo.hatchmarket.310_diamond',
      'com.sepuluhmultindo.hatchmarket.470_diamond',
      'com.sepuluhmultindo.hatchmarket.650_diamond'
    ];
    $scope.setPage = function (index) {
      if ($("#shopTab-" + index).hasClass('active')) {
        return;
      }
      $('.shopPageContent').hide();
      $('#shopPage-' + index).fadeIn('fast');

      $('#shopPageNav li').removeClass('active')
      $("#shopTab-" + index).addClass('active');
    }

    $scope.actionButtonDiamondShop = $w.GameApp.IAP.buy;
    $scope.onPurchaseIncubators = function (incId) {
      console.log('buy diamonds');
    }

    $scope.openDetailIncubatorShopPopup = function (incubatorShopId) {
      $scope.activeIncubator = new izyObject('IncubatorBalance').get(incubatorShopId);

      $scope.myPopup = $ionicPopup.show({
        title: $scope.activeIncubator.name,
        subTitle: "<div> <img src='" + $scope.activeIncubator.level + "'</div><div>" + $scope.activeIncubator.level_name + "</div>",
        templateUrl: 'templates/popup-detail-incubatorshop.html',
        scope: $scope
      });
    }
  }
  /*--------------------------------------------------------------------------------------------------------------*/

  ng.module('gamesapp').controller('ShopCtrl', ShopCtrl);
  ng.module('gamesapp').controller('MainCtrl', function () { });
})(this, this.angular, this.jQuery);

//(function RedeemController($w, ng, $) {
//  'use strict';
//  ng.module('gamesapp').controller('RedeemCtrl', ['$scope',
//      function RedeemCtrl($scope, $ionicPopup, AppService) {


//      }]);

//})(this, this.angular, this.jQuery);

(function RedeemController($w, ng, $) {
    'use strict';
    function RedeemCtrl($scope, $ionicPopup) { // Pengaturan Redeem.
        //-- declaration default object        
        $scope.showConfirm = function () {
            $scope.data = {};
            $scope.myPopup = $ionicPopup.show({
                title: 'FINE GOLD 1G',
                templateUrl: 'templates/popup-detail-finegold.html',//'Redeem 1G Fine Gold with 6.500 Coins?'
                scope: $scope,
                onTap: function (e) {
                    return true;
                }
            });
            $scope.myPopup.then(function (result) {
                if (result) {
                    $scope.showPopupData();
                }
            });
        };

        $scope.showPopupData = function () {
            $scope.userData = {};
            $scope.myPopupUser = $ionicPopup.show({
                title: 'FINE GOLD 1G',
                templateUrl: 'templates/popup-detail-datagold.html',
                scope: $scope,
                onTap: function (e) {
                    return true;
                }
            });
        }

        $scope.showPulsa = function () {
            $scope.data = {};
            $scope.myPopupPulsa = $ionicPopup.show({
                title: 'PHONE BALANCE IDR 20K',
                templateUrl: 'templates/popup-detail-pulsa.html',//'Redeem 1G Fine Gold with 6.500 Coins?'
                scope: $scope,
                onTap: function (e) {
                    return true;
                }
            });
            $scope.myPopupPulsa.then(function (result) {
                if (result) {
                    $scope.showPopupDataPulsa();
                }
            });
        };

        $scope.showPopupDataPulsa= function () {
            $scope.userData = {};
            $scope.myPopupUser = $ionicPopup.show({
                title: 'PHONE BALANCE IDR 20K',
                templateUrl: 'templates/popup-detail-datapulsa.html',
                scope: $scope,
                onTap: function (e) {
                    return true;
                }
            });
        }
    }
    /*--------------------------------------------------------------------------------------------------------------*/

    ng.module('gamesapp').controller('RedeemCtrl', RedeemCtrl);
    ng.module('gamesapp').controller('MainCtrl', function () { });
})(this, this.angular, this.jQuery);


(function SaveImageFile(window) {
  /**
   * Convert a base64 string in a Blob according to the data and contentType.
   * 
   * @param b64Data {String} Pure base64 string without contentType
   * @param contentType {String} the content type of the file i.e (image/jpeg - image/png - text/plain)
   * @param sliceSize {Int} SliceSize to process the byteCharacters
   * @see http://stackoverflow.com/questions/16245767/creating-a-blob-from-a-base64-string-in-javascript
   * @return Blob
   */
  function b64toBlob(b64Data, contentType, sliceSize) {
    contentType = contentType || '';
    sliceSize = sliceSize || 512;

    var byteCharacters = atob(b64Data);
    var byteArrays = [];

    for (var offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      var slice = byteCharacters.slice(offset, offset + sliceSize);

      var byteNumbers = new Array(slice.length);
      for (var i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      var byteArray = new Uint8Array(byteNumbers);

      byteArrays.push(byteArray);
    }

    var blob = new Blob(byteArrays, { type: contentType });
    return blob;
  }

  /**
   * Create a Image file according to its database64 content only.
   * 
   * @param folderpath {String} The folder where the file will be created
   * @param filename {String} The name of the file that will be created
   * @param content {Base64 String} Important : The content can't contain the following string (data:image/png[or any other format];base64,). Only the base64 string is expected.
   */
  function savebase64AsImageFile(folderpath, filename, content, contentType) {
    // Convert the base64 string in a Blob
    var DataBlob = b64toBlob(content, contentType);

    console.log("Starting to write the file :3");

    window.resolveLocalFileSystemURL(folderpath, function (dir) {
      console.log("Access to the directory granted succesfully");
      dir.getFile(filename, { create: true }, function (file) {
        console.log("File created succesfully.");
        file.createWriter(function (fileWriter) {
          console.log("Writing content to file");
          fileWriter.write(DataBlob);
        }, function () {
          alert('Unable to save file in path ' + folderpath);
        });
      });
    });
  }



  window.b64toBlob = window.b64toBlob || b64toBlob;
  window.savebase64AsImageFile = window.savebase64AsImageFile || savebase64AsImageFile;
})(window);