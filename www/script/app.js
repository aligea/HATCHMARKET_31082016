(function FirstRun($w) {
  var templateModules = [
    'templates/page-main.html',
    'templates/page-shop.html',
    'templates/page-egg.html',
    'templates/page-share.html',
    'templates/page-redeem.html',
    'templates/page-island.html',
    'templates/page-char.html',
    'templates/template.html'
  ];
  var totalTemplateToLoad = templateModules.length;
  var mainSwiper = {};
  var $ionicPlatform;

  function onIonicReady() {
    if (window.cordova && window.cordova.plugins.Keyboard) {
      // Hide the accessory bar by default (remove this to show the accessory bar above the keyboard
      // for form inputs)
      cordova.plugins.Keyboard.hideKeyboardAccessoryBar(true);

      // Don't remove this line unless you know what you are doing. It stops the viewport
      // from snapping when text inputs are focused. Ionic handles this internally for
      // a much nicer keyboard experience.
      cordova.plugins.Keyboard.disableScroll(true);
    }
    if (window.StatusBar) {
      StatusBar.styleDefault();
      StatusBar.hide();
    }

    $ionicPlatform.registerBackButtonAction(function() {
      if (window.cordova && window.cordova.plugins.Keyboard) {
        cordova.plugins.Keyboard.close();
      }
    }, 100);

    function keyBoardHandler(e) {
      if (window.StatusBar) {
        StatusBar.hide();
        window.focus();
      }
    }
    window.addEventListener('native.keyboardshow', function() {
      $('.popup-container').css({
        'position': 'relative',
        'padding-top': '15%'
      });

      $('#inputNicknameForm').addClass('onKeyboardShow');      
      keyBoardHandler();
    });
    window.addEventListener('native.keyboardhide', function() {
      $('.popup-container').css({
        'position': 'absolute',
        'padding-top': 'initial'
      });
      $('#inputNicknameForm').removeClass('onKeyboardShow');
      keyBoardHandler();
    });

    window.addEventListener('resume', function() {
      window.location.href = 'index.html';
    });
  };

  function onModuleLoaded($rootScope, AppService) {
    //$w.FastClick.attach(document.body);

    $rootScope.playerChars = [];

    $rootScope.activePage = 2;
    $rootScope.setSlide = function(index) {
      // $ionicSlideBoxDelegate.slide(index);
      // $scope.setActivePage(index);

      if (mainSwiper.slideTo) {
        mainSwiper.slideTo(index);
      }
    };

    //$rootScope.slideChanged = function(index) {
    //  $ionicTabsDelegate.select(index);
    //  $rootScope.setActivePage(index);
    //};
    $rootScope.setActivePage = function(index) {
      if ($(".bottomNav li").eq(index).hasClass('active')) {
        return;
      }

      $('.iconmenu.noActive').show();
      $('.iconmenu.onActive').hide();
      $(".bottomNav li").removeClass('active');
      $(".bottomNav li").eq(index).addClass('active');
      $(".bottomNav li.active .iconmenu.noActive").hide();
      $(".bottomNav li.active .iconmenu.onActive").slideDown();

      if (index === 2) {
        $('.incubators.animated').show();

        // $('.incubators').css({ 'opacity': 0, transform: 'translate3d(100%, 100%, 100%)' });
        // var percent = 100;
        // var opacity = 0;

        // function animate() {
        //   if (percent >= 0) {
        //     requestAnimationFrame(animate);
        //   }
        //   if (percent < 0) percent = 0;
        //   $('.incubators').css({
        //     'opacity': opacity,
        //     "transform": 'perspective(2px) translate3d(0, ' + percent + '%, 0)'
        //   });
        //   percent -= 4;
        //   opacity += 0.04;
        // }
        // animate();
      } else {

        $('.incubators.animated').hide();
      };

      if (index === 4) {
        $rootScope.refreshSharePlayerChars();
      }

    };

    $rootScope.setSlide($rootScope.activePage);

    function initializeSwiper() {
      var footer = $('#footerWrapper').height(),
        header = $('#headerWrapper').height(),
        body = window.innerHeight - footer - header - 1;

      $('section .content').css({
        'height': body + 'px',
        'width': window.innerWidth + 'px'
      });
      $('#swiper-main-layout').css({
        'height': body + 'px',
        'width': window.innerWidth + 'px'
      });

      if (mainSwiper.destroy) {
        mainSwiper.destroy();
      }

      mainSwiper = new Swiper('#swiper-main-layout', {
        initialSlide: $rootScope.activePage,
        onSlideChangeStart: function(swiper) {
          $rootScope.setActivePage(swiper.activeIndex);
          //console.log(swiper.activeIndex);
        }
      });

    };

    var loadedTemplate = 0;
    $rootScope.$on("$includeContentLoaded", function(event, templateName) {
      //console.log(templateName);
      loadedTemplate += 1;
      //console.log(loadedTemplate, templateName, totalTemplateToLoad);

      if (loadedTemplate === totalTemplateToLoad) {
        initializeSwiper();
        $w.GameApp.Run();
      }
    });


    AppService.initApp();
  };

  $w.angular.module('gamesapp', ['ionic', 'ngCordova'])
    .run(['$ionicPlatform', '$rootScope', 'AppService',
      function(a, l, i) {
        $ionicPlatform = a;
        a.ready(onIonicReady);
        onModuleLoaded(l, i);
      }
    ])


})(this);

(function GlobalFunctions($w, PIXI) {
  'use strict';

  function izyObject(name) {
    var objectRoot = (globalVar.appName) ? globalVar.appName : 'db_';
    var setObjectName = function(name) {
      _objectName = objectRoot + '_' + name + '_';
      return _objectName;
    }
    var _objectName = setObjectName(name);

    return {
      objectName: function(name) {
        _objectName = objectRoot + '_' + name + '_';
        return _objectName;
      },
      getAll: function() {
        var objectData = [];
        for (var key in localStorage) {
          if (key.indexOf(_objectName) == 0) {
            objectData.push(JSON.parse(localStorage[key]));
          }
        }
        //console.dir(objectData);
        return objectData;
      },
      get: function(objectId) {
        var i = objectId;
        if (localStorage[_objectName + i]) {
          return JSON.parse(localStorage[_objectName + i]);
        }
      },
      getOne: function() {
        var obj = this.getAll();
        return (obj.length > 0) ? obj[0] : {};
      },
      delete: function(objectId) {
        localStorage.removeItem(_objectName + objectId);
      },
      store: function(obj) {
        if (!obj.hasOwnProperty('id')) {
          var objectData = this.getAll();
          var highest = 0;
          for (var i = 0; i < objectData.length; i++) {
            if (objectData[i].id > highest) {
              highest = objectData[i].id;
            }
          }
          obj.id = ++highest;
        }

        localStorage[_objectName + obj.id] = JSON.stringify(obj);
        return obj;
      },
      reset: function() {
        var objectData = this.getAll();
        for (var idx in objectData) {
          var obj = objectData[idx];
          this.delete(obj.id);
        }
      },
      findOne: function(field, value) {
        var objectData = this.getAll();
        var result;
        for (var index in objectData) {
          var obj = objectData[index];
          for (var propertyObj in obj) {
            if (propertyObj == field) {
              if (value == obj[propertyObj]) {
                return obj;
              }
            }
          }
        }
        return result;
      },
      storeAll: function(objectArray) {
        for (var index in objectArray) {
          this.store(objectArray[index]);
        }
      }
    };
  };

  function clone(obj) {
    var copy;

    // Handle the 3 simple types, and null or undefined
    if (null == obj || "object" != typeof obj) return obj;

    // Handle Date
    if (obj instanceof Date) {
      copy = new Date();
      copy.setTime(obj.getTime());
      return copy;
    }

    // Handle Array
    if (obj instanceof Array) {
      copy = [];
      for (var i = 0, len = obj.length; i < len; i++) {
        copy[i] = clone(obj[i]);
      }
      return copy;
    }

    // Handle Object
    if (obj instanceof Object) {
      copy = {};
      for (var attr in obj) {
        if (obj.hasOwnProperty(attr)) copy[attr] = clone(obj[attr]);
      }
      return copy;
    }

    throw new Error("Unable to copy obj! Its type isn't supported.");
  };

  function compare(a, b) {
    if (Number(a.id) < Number(b.id)) return -1;
    if (Number(a.id) > Number(b.id)) return 1;
    return 0;
  };

  $w.globalVar = {
    appName: 'GamesApp',
    baseUrl: 'http://10multi.id/hatchmarket',
  };
  $w.timerTick = false;
  $w.izyObject = izyObject;
  $w.clone = clone;
  $w.sortById = compare;
})(this, this.PIXI);

(function xmiLoading($w, $) {
  var gmPopup = {};

  var gmLoading = {
    show: function(options) {
      $w.document.getElementById('gmLoader').style.visibility = 'visible';

      if (options) {
        if (options.duration) {
          $w.setTimeout(gmLoading.hide, options.duration);
        }

      }
    },
    hide: function(callbackFunction) {
      $w.document.getElementById('gmLoader').style.visibility = 'hidden';
      if (callbackFunction && typeof(callbackFunction) == 'function') {
        callbackFunction();
      }
    }
  };


  var enviLoading = {
    show: function(options) {
      if (options.template) {
        $('#enviLoader .loading').html(options.template);
      }
      if (options.duration) {
        $w.setTimeout(enviLoading.hide, options.duration);
      }
      gmLoading.hide();
      $w.document.getElementById('enviLoader').style.visibility = 'visible';
    },
    hide: function(callbackFunction) {
      $w.document.getElementById('enviLoader').style.visibility = 'hidden';
      if (callbackFunction && typeof(callbackFunction) == 'function') {
        callbackFunction();
      }
    }
  };


  $w.gmLoading = gmLoading;
  $w.gmPopup = gmLoading;
  $w.enviLoading = enviLoading;

  // $w.setTimeout(function() {
  //   $w.gmLoading.show({ duration: 500 });
  // }, 500);
})(this, this.jQuery);


(function xmiSwipeDetect($w) {

  function swipedetect(el, callback) {

    var touchsurface = el,
      swipedir,
      startX,
      startY,
      distX,
      distY,
      threshold = 150, //required min distance traveled to be considered swipe
      restraint = 100, // maximum distance allowed at the same time in perpendicular direction
      allowedTime = 300, // maximum time allowed to travel that distance
      elapsedTime,
      startTime,
      handleswipe = callback || function(swipedir) {}

    touchsurface.addEventListener('touchstart', function(e) {
      var touchobj = e.changedTouches[0]
      swipedir = 'none'
      dist = 0
      startX = touchobj.pageX
      startY = touchobj.pageY
      startTime = new Date().getTime() // record time when finger first makes contact with surface
      e.preventDefault()
    }, false)

    touchsurface.addEventListener('touchmove', function(e) {
      e.preventDefault() // prevent scrolling when inside DIV
    }, false)

    touchsurface.addEventListener('touchend', function(e) {
      var touchobj = e.changedTouches[0]
      distX = touchobj.pageX - startX // get horizontal dist traveled by finger while in contact with surface
      distY = touchobj.pageY - startY // get vertical dist traveled by finger while in contact with surface
      elapsedTime = new Date().getTime() - startTime // get time elapsed
      if (elapsedTime <= allowedTime) { // first condition for awipe met
        if (Math.abs(distX) >= threshold && Math.abs(distY) <= restraint) { // 2nd condition for horizontal swipe met
          swipedir = (distX < 0) ? 'left' : 'right' // if dist traveled is negative, it indicates left swipe
        } else if (Math.abs(distY) >= threshold && Math.abs(distX) <= restraint) { // 2nd condition for vertical swipe met
          swipedir = (distY < 0) ? 'up' : 'down' // if dist traveled is negative, it indicates up swipe
        }
      }
      handleswipe(swipedir)
      e.preventDefault()
    }, false)
  }

  $w.swipeDetector = swipedetect;

  $w.load = function() {
    var el = $w.document.getElementById('environtment-1');
    swipeDetector(el, function(swipedir) {
      console.log(swipedir);
    });
  }
})(this);

(function xmiRefresh($w) {
  function clear() {
    var els = document.getElementsByTagName('canvas');
    for (var i in els) {
      var old_element = els[i];
      var new_element = old_element.cloneNode(true);
      old_element.parentNode.replaceChild(new_element, old_element);
    }

  }
  $w.refreshCanvas = clear;
  $w.refreshListener = function() {
    var els = document.getElementsByTagName('div');
    for (var i in els) {
      var old_element = els[i];
      var new_element = old_element.cloneNode(true);
      //old_element.parentNode.replaceChild(new_element, old_element);
    }
  }
})(this);