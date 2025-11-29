
(function IslandController(ng, $, $w, PIXI, Swiper) {
  'use strict';
  ng.module('gamesapp').controller('IslandCtrl',
    ['$scope', '$rootScope', '$ionicLoading', '$ionicPopup', 'AppService',
    function ($scope, $rootScope, $ionicLoading, $ionicPopup, AppService) {
      //-- declare variables
      var swiperDecoration, swiperEquipment;

      $w.GameApp.IslandEnviAnim.setup($ionicLoading, $ionicPopup, $scope, AppService);

      $scope.limitCharsEachEnvi = 10;
      $scope.charsInEnvi = [];
      $scope.refresData = refresData;
      $scope.totalAvailableSlot = AppService.inventorySlot.getTotalAvailableSlot();
      $scope.totalItemInSlot = AppService.inventorySlot.getTotalItemInSlot();
      $scope.inventorySlot = AppService.inventorySlot.fetchAll();

      $scope.openEnvirontment = function (environtmentId) {
        var playerInfo = $w.izyObject('PlayerInfo').getOne();
        var IslandEnviAnim = $w.GameApp.IslandEnviAnim;
        if (Number(playerInfo.currentEnvirontment) < Number(environtmentId)) {
          IslandEnviAnim.openDetailEnvirontment(environtmentId);
        } else {
          IslandEnviAnim.enterEnvirontment(environtmentId);
        }
      };

      $scope.reloadPlayerInfo = function () {
        $rootScope.playerInfo = $w.izyObject('PlayerInfo').getOne();
      };
      $scope.swapToEnvi = $w.GameApp.IslandEnviAnim.moveIteminInventorySlotToEnvirontment;
      $scope.setTabMenu = function (tabId) {
        if ($('#gameTabMenu #tab' + tabId).hasClass('active')) {
          //return;
        }
        $('#gameTabMenu .col').removeClass('active');
        $('#gameTabMenu #tab' + tabId).addClass('active');

        $('.tab-content').hide();
        $('#tabcontent_' + tabId).show();
      };
      $scope.backtoHome = $w.GameApp.IslandEnviAnim.leaveEnvirontment;
      $scope.openMenu = function () {
        refresData();

        $('#menu-backdrop').addClass('active');
        $('#bottonMenu').hide();
        $('#gameMenu').show();
        //$('#gameMenu').css({ 'opacity': 1, 'visibility': 'visible' });

        $scope.setTabMenu(1);
        $w.setTimeout(function () {
          fixLayoutContent();
          initializeSwiper();

        }, 500);
      };
      $scope.closeMenu = function () {
        $('#bottonMenu').show();
        $('#gameMenu').hide();
        //$('#gameMenu').css({ 'opacity': 0, 'visibility': 'hidden' });
        $('#menu-backdrop').removeClass('active');

      };
      $scope.purchaseDecoration = $w.GameApp.IslandEnviAnim.purchaseDecoration;
      $scope.purchaseEquipment = function (equipId) {
        var item = getEquipItem(equipId);
        console.log(item);
      };
      $scope.buyInventorySlot = $w.GameApp.IslandEnviAnim.purchaseFiveInventorySlot;
      $scope.onSwipeInActiveEnvi = $w.GameApp.IslandEnviAnim.onSwipingInEnvirontment;
      $scope.PurchasingIsland = $w.GameApp.IslandEnviAnim.PurchasingIsland;

      function fixLayoutContent() {
        var tabContentHeight = ($('#tabcontent_2').height());
        var marginTop = 50;
        $('#tabcontent_2 .inner, #tabcontent_3 ion-scroll').css({
          'height': (tabContentHeight - marginTop) + 'px'
        });
      };
      function initializeSwiper() {
        var h = $('#swiper-decoration-parent').height();
        var w = $('#swiper-decoration-parent').width();
        var h2 = $('#tabcontent_1').height() / 2;


        h = h2 - 30;
        w = w * 85 / 100;
        $('#swiper-decoration, .swiper-slider, #swiper-equipment').css({
          height: h + 'px',
          width: w + 'px'
        });
        $('#swiper-decoration img, #swiper-equipment img').css({ 'height': h + 'px' });

        if (!swiperDecoration) {
          swiperDecoration = new Swiper('#swiper-decoration', {
            // Navigation arrows
            nextButton: '#swiper-decoration-next',
            prevButton: '#swiper-decoration-prev',
            width: w,
            height: h,
            freeMode: false,
            freeModeMomentum: false,
            buttonDisabledClass: 'not-available',
          });

          swiperEquipment = new Swiper('#swiper-equipment', {
            // Navigation arrows
            nextButton: '#swiper-equipment-next',
            prevButton: '#swiper-equipment-prev',
            width: w,
            height: h,
            freeMode: false,
            freeModeMomentum: false,
            buttonDisabledClass: 'not-available',
          });
        }
      };
      function refresData() {
        $scope.totalAvailableSlot = AppService.inventorySlot.getTotalAvailableSlot();
        $scope.totalItemInSlot = AppService.inventorySlot.getTotalItemInSlot();
        $scope.inventorySlot = AppService.inventorySlot.fetchAll();

        $scope.isCanBuySlot = ($scope.totalAvailableSlot >= $scope.inventorySlot.length) ? false : true;

        $scope.decorationData = $w.GameApp.JsonData.decoration;
        $scope.equipmentData = $w.GameApp.JsonData.equipment;

        //$scope.charsInEnvi = [];
        //$scope.charsInEnvi = $w.GameApp.CharServices.getEnviPlayerChar($scope.island.id);
        //console.log($scope.charsInEnvi);
      };

      $w.addEventListener('gameappready', function () {
        $('#menu-backdrop.active').click(function () {
          $scope.closeMenu();
        });
        $scope.setTabMenu(1);
      });

    }
    ]);


})(this.angular, this.jQuery, window, this.PIXI, this.Swiper);