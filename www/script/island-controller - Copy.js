

(function IslandController(ng, $, $w, PIXI, Swiper) {
  'use strict';

  var _playerIsland = [],
    Environtments = {
      Atea: null,
      Oidur: null,
      Frusht: null,
      Routh: null
    },
    activeEnvi,
    resources = PIXI.loader.resources,
    toaster = {},
    InventorySlotService = {},
    draggingMode = {
      on: function () {
        $('#bottonMenu').hide();
        $('#toggleLifetime').hide();
        $('#backtoHome').hide();
      },
      off: function () {
        $('#bottonMenu').show();
        $('#toggleLifetime').show();
        $('#backtoHome').show();
      },
      atAvailableIsland: function () {
        $('#bottonMenu').show();
        $('#toggleLifetime').show();
        $('#backtoHome').show();
      },
      atUnAvailableIsland: function () {
        $('#bottonMenu').hide();
        $('#toggleLifetime').hide();
        $('#backtoHome').show();
      }
    },
    rendererOptions = {
      antialiasing: false,
      transparent: true,
      resolution: window.devicePixelRatio,
      autoResize: true
    },
    getIsland = function (id) {
      var island = {};
      for (var i = 0; i < $w.jsonData.island.length; i++) {
        if ($w.jsonData.island[i].id == id) {
          return island = $w.jsonData.island[i];
        }
      }
      return island;
    },
    scopeEnvi = {},
    myPopup = {};

  var IslandServices = {};
  var aPopup = {};
  var _playerInfo = $w.izyObject('PlayerInfo').getOne();
  var _animation = {};
  var renderer = new PIXI.autoDetectRenderer(window.innerWidth, window.innerHeight, rendererOptions, true);



  function Atea() {
    var envi = {};
    var mode = 1;

    var paths = [
      { id: 1, x: 78, y: 1684, area: 'land', scale: 1 },
      { id: 2, x: 737, y: 1219, area: 'land', scale: 1 },
      { id: 3, x: 375, y: 1020, area: 'land', scale: 1 },
      { id: 4, x: 170, y: 680, area: 'land', scale: 1 },
      { id: 5, x: 427, y: 437, area: 'land', scale: 1 },
      { id: 6, x: 417, y: 86, area: 'air', scale: 1 }
    ];
    renderer = new PIXI.autoDetectRenderer(window.innerWidth, window.innerHeight, rendererOptions, true);
    $('#environtment-1').html(renderer.view);

    // create the root of the scene graph
    var stage = new PIXI.Container();

    // new sprite
    var background = new PIXI.Sprite(resources.atea.texture);
    background.width = window.innerWidth;
    background.height = window.innerHeight;

    var decorContainer = new PIXI.Container(),
      holderContainer = new PIXI.Container();

    function resizeRenderer() {
      var maxWidth = 1080; // Max width for the image
      var maxHeight = 1920; // Max height for the image
      var ratio = 0; // Used for aspect ratio
      var width = window.innerWidth; // Current image width
      var height = window.innerHeight; // Current image height

      // Check if the current width is larger than the max
      if (width > maxWidth) {
        ratio = maxWidth / width; // get ratio for scaling image
        height = height * ratio; // Reset height to match scaled image
        width = width * ratio; // Reset width to match scaled image
      }

      // Check if current height is larger than max
      if (height > maxHeight) {
        ratio = maxHeight / height; // get ratio for scaling image
        width = width * ratio; // Reset width to match scaled image
        height = height * ratio; // Reset height to match scaled image
      }

      renderer.resize(320, 568);
    };

    function runAnimation() {
      //createCloud();

      createFountain();
      //createDecorHolder();

      //exDecor();

      createGold();

      background.addChild(decorContainer);
      stage.addChild(background);

      showDecorInEnvirontment();



      function animate() {
        _animation = $w.ionic.requestAnimationFrame(animate);
        renderer.render(stage);
      }
      animate();
      if (typeof (cbFn) == 'function') {
        cbFn();
      }
    };

    function exDecor() {
      var path = paths[8];
      var holder = new PIXI.Sprite(resources.enableHolder.texture);
      var decorSprite = new PIXI.Sprite(resources['decorItem-15'].texture);
      holder.position.set(path.x, path.y);
      holder.scale.set(background.scale.x / 1.5, background.scale.y / 1.5);

      var scale = 0.8;
      decorSprite.scale.set(scale, scale);

      //-- to make center point same as holder
      decorSprite.x = holder.x - (decorSprite.width / 2) + (holder.width / 2);

      //-- to make item landing same as holder
      decorSprite.y = holder.y - decorSprite.height + holder.height;
      if (path.area == 'air') {
        //decorSprite.y = holder.y;
        decorSprite.y = holder.y - (decorSprite.height / 2) + (holder.height / 2);
      }


      background.addChild(decorSprite);
      background.addChild(holder);
    };

    function getPath(x, y) {

      paths.forEach(function (path) {
        if (path.x == x && path.y == y) {
          return path;
        }
      });
      return {};
    };

    function showDecorInEnvirontment() {
      background.removeChild(decorContainer);
      decorContainer = new PIXI.Container();


      Environtments.Atea.decorationItems = IslandServices.fetchDecorationItems('Atea');

      for (var i = 0; i < Environtments.Atea.decorationItems.length; i++) {
        var decorItem = Environtments.Atea.decorationItems[i].decorItem;
        var holder = Environtments.Atea.decorationItems[i].holder;
        var path = Environtments.Atea.decorationItems[i].path;

        //-- load decor
        var decorSprite = new PIXI.Sprite(resources['decorItem-' + decorItem.id].texture);

        //-- to make center point same as holder
        decorSprite.x = holder.x - (decorSprite.width / 2) + (holder.width / 2);

        //-- to make item landing same as holder
        decorSprite.y = holder.y - decorSprite.height + holder.height;
        if (path.area == 'air') {
          //decorSprite.y = holder.y;
          decorSprite.y = holder.y - (decorSprite.height / 2) + (holder.height / 2);
        }
        var scale = 1;
        decorSprite.scale.set(scale, scale);
        decorContainer.addChild(decorSprite);
      }
      background.addChild(decorContainer);
      draggingMode.off();
    };

    function createDecorHolder(decorItem) {
      var totalAvailableSlot = InventorySlotService.getTotalAvailableSlot(),
        totalItemInSlot = InventorySlotService.getTotalItemInSlot();

      function onSelectedPath(holder, path) {
        //-- swap item from island to inventory slot if player choose path that contains decor item
        var isPathContainsItem = false;
        for (var idx in Environtments.Atea.decorationItems) {
          var decorationItem = Environtments.Atea.decorationItems[idx];
          if (decorationItem.path.id === path.id) {
            isPathContainsItem = true;
            //-- add this decor to inventory slot 
            InventorySlotService.addItem(decorationItem.decorItem.id);

            //-- remove this decor in this array
            Environtments.Atea.decorationItems.splice(idx, 1);

            break;
          }
        }

        //-- increaseEnviPoint
        if (!isPathContainsItem) {
          IslandServices.increaseEnviPoint();
        }

        //-- save decor to server with this path
        var item = $w.clone(decorItem);
        item.pathInIsland = path;
        Environtments.Atea.decorationItems.push({
          decorItem: decorItem,
          path: path,
          holder: { x: holder.x, y: holder.y, height: holder.height, width: holder.width }
        });

        IslandServices.saveDecorationInEnvirontment('Atea', Environtments.Atea.decorationItems);

        showDecorInEnvirontment();

        //-- reset holder container 
        background.removeChild(holderContainer);
        holderContainer = new PIXI.Container();
      };

      function isPathAvailable(path) {
        var isPathContainsItem = false;
        for (var idx in Environtments.Atea.decorationItems) {
          var decorationItem = Environtments.Atea.decorationItems[idx];
          if (decorationItem.path.id === path.id) {
            isPathContainsItem = true;
            break;
          }
        }

        if (totalAvailableSlot === totalItemInSlot && isPathContainsItem) {
          return false;
        }

        return true;
      };

      paths.forEach(function (path) {
        if (!path.x) return;
        var activeHolder;
        var isAvailable = isPathAvailable(path);

        if (path.area == decorItem.area && isAvailable) {
          activeHolder = new PIXI.Sprite(resources.enableHolder.texture);
          activeHolder.interactive = true;
          activeHolder.on('click', function () { onSelectedPath(this, path); });
        } else {
          activeHolder = new PIXI.Sprite(resources.disableHolder.texture);
        }

        activeHolder.scale.set(background.scale.x / 1.5, background.scale.y / 1.5);
        activeHolder.position.set(path.x, path.y);
        holderContainer.addChild(activeHolder);
      });
      background.addChild(holderContainer);
    };

    function createFountain() {
      var fountain = new PIXI.spine.Spine(resources.fountainAtea.spineData);
      fountain.skeleton.setToSetupPose();
      fountain.update(0);
      fountain.autoUpdate = true;
      fountain.state.setAnimationByName(0, 'Fountain', true);
      fountain.state.timeScale = 1;

      // create a container for the spine animation and add the animation to it
      var fountainCont = new PIXI.Container();
      fountainCont.addChild(fountain);
      fountainCont.position.set(230, 450);
      background.addChild(fountainCont);
    };

    function createGold() {
      var gold = new PIXI.spine.Spine(resources.goldAtea.spineData);
      gold.skeleton.setToSetupPose();
      //gold.update(0);
      // gold.autoUpdate = true;
      gold.state.setAnimationByName(0, 'Bling', true);
      //gold.state.timeScale = 0.5;


      gold.position.set(900, 700);

      //var goldContainer = new PIXI.Container();
      //goldContainer.addChild(gold);
      //goldContainer.position.set(700, 700);



      background.addChild(gold);
    };

    function createCloud() {
      var cloud = new PIXI.spine.Spine(resources.cloudSkeleton.spineData);
      cloud.skeleton.setToSetupPose();
      cloud.update(0);
      cloud.autoUpdate = true;
      cloud.state.setAnimationByName(0, 'Awan_1', true);
      cloud.state.timeScale = 1;

      var cloudContainer = new PIXI.Container();
      cloudContainer.addChild(cloud);
      cloudContainer.position.set(400, 100);


      background.addChild(cloudContainer);
    };

    function createOrodocus(x, y) {
      var char = new PIXI.spine.Spine(resources.orodocus.spineData);
      char.skeleton.setToSetupPose();
      char.update(0);
      char.autoUpdate = false;
      char.state.setAnimationByName(0, 'Idle', true);
      char.state.timeScale = 1;



      //var charContainer = new PIXI.Container();
      //charContainer.addChild(char);
      //charContainer.position.set(656, 1000);
      //charContainer.scale.set(0.2, 0.2);


      char.position.set(x, y);
      char.scale.set((background.scale.x / 2), (background.scale.y / 2));



      background.addChild(char);
    };

    function createErp(x, y) {
      var char = new PIXI.spine.Spine(resources.erp.spineData);
      char.skeleton.setToSetupPose();
      char.update(0);
      char.autoUpdate = true;
      char.state.setAnimationByName(0, 'Idle', true);
      char.state.timeScale = 1;

      char.position.set(x, y);
      char.scale.set((background.scale.x / 2), (background.scale.y / 2));

      background.addChild(char);
    }

    function createEos(x, y) {
      var char = new PIXI.spine.Spine(resources.eos.spineData);
      char.skeleton.setToSetupPose();
      char.update(0);
      char.autoUpdate = true;
      char.state.timeScale = 1;

      char.position.set(x, y);
      char.scale.set((background.scale.x / 2), (background.scale.y / 2));

      if (mode % 2 == 0) {
        char.state.setAnimationByName(0, 'Idle', true);
      } else {
        char.state.setAnimationByName(0, 'Attack', true);
      }

      mode++;

      background.addChild(char);
    };

    envi.draggingItem = function (decorItem) {
      draggingMode.on();
      /*
      toaster.show({
        template: "Choose one of available place",
        duration: 1500,
        noBackdrop: true
      });
      */
      createDecorHolder(decorItem);
    };
    envi.decorationItems = IslandServices.fetchDecorationItems('Atea');
    envi.run = runAnimation;

    return envi;
  };

  function Oidur() {
    var envi = {};
    var mode = 1;

    var paths = [
      { id: 1, x: 364, y: 1653, area: 'land', scale: 1 },
      { id: 2, x: 27, y: 1352, area: 'land', scale: 1 },
      { id: 3, x: 104, y: 873, area: 'land', scale: 1 },
      { id: 4, x: 636, y: 873, area: 'land', scale: 1 },
      { id: 5, x: 510, y: 494, area: 'land', scale: 1 },
      { id: 6, x: 581, y: 67, area: 'air', scale: 1 }
    ];
    renderer = new PIXI.autoDetectRenderer(window.innerWidth, window.innerHeight, rendererOptions, true);
    $('#environtment-1').html(renderer.view);

    // create the root of the scene graph
    var stage = new PIXI.Container();
    var background = new PIXI.Container();

    var spinebg = new PIXI.spine.Spine(resources.oidur.spineData);
    spinebg.skeleton.setToSetupPose();
    spinebg.update(0);
    spinebg.autoUpdate = true;
    spinebg.state.setAnimationByName(0, 'Oidur', true);
    //spinebg.state.timeScale = 0.1;

    background.addChild(spinebg);

    var localRect = spinebg.getLocalBounds();
    spinebg.position.set(-localRect.x, -localRect.y);

    var scale = Math.min((renderer.width) / background.width, (renderer.height) / background.height);
    scale = scale / window.devicePixelRatio;
    background.scale.set(scale, scale);

    var decorContainer = new PIXI.Container(),
      holderContainer = new PIXI.Container();

    createBlur(background);

    function runAnimation() {
      //background.addChild(decorContainer);
      stage.addChild(background);
      createBlur(background);



      animate();

      function animate() {

        renderer.render(stage);
        requestAnimationFrame(animate);
      }
      if (typeof (cbFn) == 'function') {
        cbFn();
      }
    };

    function exDecor() {
      var path = paths[8];
      var holder = new PIXI.Sprite(resources.enableHolder.texture);
      var decorSprite = new PIXI.Sprite(resources['decorItem-15'].texture);
      holder.position.set(path.x, path.y);
      holder.scale.set(background.scale.x / 1.5, background.scale.y / 1.5);

      var scale = 0.8;
      decorSprite.scale.set(scale, scale);

      //-- to make center point same as holder
      decorSprite.x = holder.x - (decorSprite.width / 2) + (holder.width / 2);

      //-- to make item landing same as holder
      decorSprite.y = holder.y - decorSprite.height + holder.height;
      if (path.area == 'air') {
        //decorSprite.y = holder.y;
        decorSprite.y = holder.y - (decorSprite.height / 2) + (holder.height / 2);
      }


      background.addChild(decorSprite);
      background.addChild(holder);
    };

    function getPath(x, y) {

      paths.forEach(function (path) {
        if (path.x == x && path.y == y) {
          return path;
        }
      });
      return {};
    };

    function showDecorInEnvirontment() {
      background.removeChild(decorContainer);
      decorContainer = new PIXI.Container();
      for (var i = 0; i < Environtments.Atea.decorationItems.length; i++) {
        var decorItem = Environtments.Atea.decorationItems[i].decorItem;
        var holder = Environtments.Atea.decorationItems[i].holder;
        var path = Environtments.Atea.decorationItems[i].path;

        //-- load decor
        var decorSprite = new PIXI.Sprite(resources['decorItem-' + decorItem.id].texture);

        //-- to make center point same as holder
        decorSprite.x = holder.x - (decorSprite.width / 2) + (holder.width / 2);

        //-- to make item landing same as holder
        decorSprite.y = holder.y - decorSprite.height + holder.height;
        if (path.area == 'air') {
          //decorSprite.y = holder.y;
          decorSprite.y = holder.y - (decorSprite.height / 2) + (holder.height / 2);
        }
        var scale = 1;
        decorSprite.scale.set(scale, scale);
        decorContainer.addChild(decorSprite);
      }
      background.addChild(decorContainer);
      draggingMode.off();
    };

    function createDecorHolder(decorItem) {
      var totalAvailableSlot = InventorySlotService.getTotalAvailableSlot(),
        totalItemInSlot = InventorySlotService.getTotalItemInSlot();

      function onSelectedPath(holder, path) {
        //-- swap item from island to inventory slot if player choose path that contains decor item
        var isPathContainsItem = false;
        for (var idx in Environtments.Atea.decorationItems) {
          var decorationItem = Environtments.Atea.decorationItems[idx];
          if (decorationItem.path.id === path.id) {
            isPathContainsItem = true;
            //-- add this decor to inventory slot 
            InventorySlotService.addItem(decorationItem.decorItem.id);

            //-- remove this decor in this array
            Environtments.Atea.decorationItems.splice(idx, 1);

            break;
          }
        }

        //-- save decor to server with this path
        var item = $w.clone(decorItem);
        item.pathInIsland = path;
        Environtments.Atea.decorationItems.push({
          decorItem: decorItem,
          path: path,
          holder: { x: holder.x, y: holder.y, height: holder.height, width: holder.width }
        });

        showDecorInEnvirontment();

        //-- reset holder container 
        background.removeChild(holderContainer);
        holderContainer = new PIXI.Container();
      };

      function isPathAvailable(path) {
        var isPathContainsItem = false;
        for (var idx in Environtments.Atea.decorationItems) {
          var decorationItem = Environtments.Atea.decorationItems[idx];
          if (decorationItem.path.id === path.id) {
            isPathContainsItem = true;
            break;
          }
        }

        if (totalAvailableSlot === totalItemInSlot && isPathContainsItem) {
          return false;
        }

        return true;
      };

      paths.forEach(function (path) {
        if (!path.x) return;
        var activeHolder;
        var isAvailable = isPathAvailable(path);

        if (path.area == decorItem.area && isAvailable) {
          activeHolder = new PIXI.Sprite(resources.enableHolder.texture);
          activeHolder.interactive = true;
          activeHolder.on('click', function () { onSelectedPath(this, path); });
        } else {
          activeHolder = new PIXI.Sprite(resources.disableHolder.texture);
        }

        activeHolder.scale.set(background.scale.x / 1.5, background.scale.y / 1.5);
        activeHolder.position.set(path.x, path.y);
        holderContainer.addChild(activeHolder);
      });
      background.addChild(holderContainer);
    };

    envi.draggingItem = function (decorItem) {
      draggingMode.on();
      /*
      toaster.show({
        template: "Choose one of available place",
        duration: 1500,
        noBackdrop: true
      });
      */
      createDecorHolder(decorItem);
    }
    envi.decorationItems = [];

    envi.run = runAnimation;

    return envi;
  };

  function Frusht() {
    var envi = {};
    var mode = 1;

    var paths = [
      { id: 1, x: 708, y: 1705, area: 'land', scale: 1 },
      { id: 2, x: 350, y: 1507, area: 'land', scale: 1 },
      { id: 3, x: 56, y: 1205, area: 'land', scale: 1 },
      { id: 4, x: 770, y: 599, area: 'land', scale: 1 },
      { id: 5, x: 21, y: 430, area: 'land', scale: 1 },
      { id: 6, x: 156, y: 93, area: 'air', scale: 1 }
    ];
    renderer = new PIXI.autoDetectRenderer(window.innerWidth, window.innerHeight, rendererOptions, true);
    $('#environtment-1').html(renderer.view);

    // create the root of the scene graph
    var stage = new PIXI.Container();

    // new sprite
    var background = new PIXI.Sprite(resources.frusht.texture);
    background.width = window.innerWidth;
    background.height = window.innerHeight;

    var decorContainer = new PIXI.Container(),
      holderContainer = new PIXI.Container();

    createBlur(background);

    function runAnimation() {
      background.addChild(decorContainer);
      stage.addChild(background);


      animate();

      function animate() {
        renderer.render(stage);
        requestAnimationFrame(animate);
      }
      if (typeof (cbFn) == 'function') {
        cbFn();
      }
    };

    function exDecor() {
      var path = paths[8];
      var holder = new PIXI.Sprite(resources.enableHolder.texture);
      var decorSprite = new PIXI.Sprite(resources['decorItem-15'].texture);
      holder.position.set(path.x, path.y);
      holder.scale.set(background.scale.x / 1.5, background.scale.y / 1.5);

      var scale = 0.8;
      decorSprite.scale.set(scale, scale);

      //-- to make center point same as holder
      decorSprite.x = holder.x - (decorSprite.width / 2) + (holder.width / 2);

      //-- to make item landing same as holder
      decorSprite.y = holder.y - decorSprite.height + holder.height;
      if (path.area == 'air') {
        //decorSprite.y = holder.y;
        decorSprite.y = holder.y - (decorSprite.height / 2) + (holder.height / 2);
      }


      background.addChild(decorSprite);
      background.addChild(holder);
    };

    function getPath(x, y) {

      paths.forEach(function (path) {
        if (path.x == x && path.y == y) {
          return path;
        }
      });
      return {};
    };

    function showDecorInEnvirontment() {
      background.removeChild(decorContainer);
      decorContainer = new PIXI.Container();
      for (var i = 0; i < Environtments.Atea.decorationItems.length; i++) {
        var decorItem = Environtments.Atea.decorationItems[i].decorItem;
        var holder = Environtments.Atea.decorationItems[i].holder;
        var path = Environtments.Atea.decorationItems[i].path;

        //-- load decor
        var decorSprite = new PIXI.Sprite(resources['decorItem-' + decorItem.id].texture);

        //-- to make center point same as holder
        decorSprite.x = holder.x - (decorSprite.width / 2) + (holder.width / 2);

        //-- to make item landing same as holder
        decorSprite.y = holder.y - decorSprite.height + holder.height;
        if (path.area == 'air') {
          //decorSprite.y = holder.y;
          decorSprite.y = holder.y - (decorSprite.height / 2) + (holder.height / 2);
        }
        var scale = 1;
        decorSprite.scale.set(scale, scale);
        decorContainer.addChild(decorSprite);
      }
      background.addChild(decorContainer);
      draggingMode.off();
    };

    function createDecorHolder(decorItem) {
      var totalAvailableSlot = InventorySlotService.getTotalAvailableSlot(),
        totalItemInSlot = InventorySlotService.getTotalItemInSlot();

      function onSelectedPath(holder, path) {
        //-- swap item from island to inventory slot if player choose path that contains decor item
        var isPathContainsItem = false;
        for (var idx in Environtments.Atea.decorationItems) {
          var decorationItem = Environtments.Atea.decorationItems[idx];
          if (decorationItem.path.id === path.id) {
            isPathContainsItem = true;
            //-- add this decor to inventory slot 
            InventorySlotService.addItem(decorationItem.decorItem.id);

            //-- remove this decor in this array
            Environtments.Atea.decorationItems.splice(idx, 1);

            break;
          }
        }

        //-- save decor to server with this path
        var item = $w.clone(decorItem);
        item.pathInIsland = path;
        Environtments.Atea.decorationItems.push({
          decorItem: decorItem,
          path: path,
          holder: { x: holder.x, y: holder.y, height: holder.height, width: holder.width }
        });

        showDecorInEnvirontment();

        //-- reset holder container 
        background.removeChild(holderContainer);
        holderContainer = new PIXI.Container();
      };

      function isPathAvailable(path) {
        var isPathContainsItem = false;
        for (var idx in Environtments.Atea.decorationItems) {
          var decorationItem = Environtments.Atea.decorationItems[idx];
          if (decorationItem.path.id === path.id) {
            isPathContainsItem = true;
            break;
          }
        }

        if (totalAvailableSlot === totalItemInSlot && isPathContainsItem) {
          return false;
        }

        return true;
      };

      paths.forEach(function (path) {
        if (!path.x) return;
        var activeHolder;
        var isAvailable = isPathAvailable(path);

        if (path.area == decorItem.area && isAvailable) {
          activeHolder = new PIXI.Sprite(resources.enableHolder.texture);
          activeHolder.interactive = true;
          activeHolder.on('click', function () { onSelectedPath(this, path); });
        } else {
          activeHolder = new PIXI.Sprite(resources.disableHolder.texture);
        }

        activeHolder.scale.set(background.scale.x / 1.5, background.scale.y / 1.5);
        activeHolder.position.set(path.x, path.y);
        holderContainer.addChild(activeHolder);
      });
      background.addChild(holderContainer);
    };

    envi.draggingItem = function (decorItem) {
      draggingMode.on();
      toaster.show({
        template: "Choose one of available place",
        duration: 1500,
        noBackdrop: true
      });
      createDecorHolder(decorItem);
    }
    envi.decorationItems = [];

    envi.run = runAnimation;

    return envi;
  };

  function Routh() {
    var envi = {};
    var mode = 1;

    var paths = [
      { id: 1, x: 102, y: 1734, area: 'land', scale: 1 },
      { id: 2, x: 558, y: 1471, area: 'land', scale: 1 },
      { id: 3, x: 756, y: 934, area: 'land', scale: 1 },
      { id: 4, x: 425, y: 577, area: 'land', scale: 1 },
      { id: 5, x: 66, y: 476, area: 'land', scale: 1 },
      { id: 6, x: 172, y: 96, area: 'air', scale: 1 }
    ];
    renderer = new PIXI.autoDetectRenderer(window.innerWidth, window.innerHeight, rendererOptions, true);
    $('#environtment-1').html(renderer.view);

    // create the root of the scene graph
    var stage = new PIXI.Container();

    // new sprite
    var background = new PIXI.Sprite(resources.routh.texture);
    background.width = window.innerWidth;
    background.height = window.innerHeight;

    var decorContainer = new PIXI.Container(),
      holderContainer = new PIXI.Container();

    createBlur(background);

    function runAnimation() {
      background.addChild(decorContainer);
      stage.addChild(background);

      animate();

      function animate() {
        renderer.render(stage);
        requestAnimationFrame(animate);
      }
      if (typeof (cbFn) == 'function') {
        cbFn();
      }
    };

    function getPath(x, y) {

      paths.forEach(function (path) {
        if (path.x == x && path.y == y) {
          return path;
        }
      });
      return {};
    };

    function showDecorInEnvirontment() {
      background.removeChild(decorContainer);
      decorContainer = new PIXI.Container();
      for (var i = 0; i < Environtments.Atea.decorationItems.length; i++) {
        var decorItem = Environtments.Atea.decorationItems[i].decorItem;
        var holder = Environtments.Atea.decorationItems[i].holder;
        var path = Environtments.Atea.decorationItems[i].path;

        //-- load decor
        var decorSprite = new PIXI.Sprite(resources['decorItem-' + decorItem.id].texture);

        //-- to make center point same as holder
        decorSprite.x = holder.x - (decorSprite.width / 2) + (holder.width / 2);

        //-- to make item landing same as holder
        decorSprite.y = holder.y - decorSprite.height + holder.height;
        if (path.area == 'air') {
          //decorSprite.y = holder.y;
          decorSprite.y = holder.y - (decorSprite.height / 2) + (holder.height / 2);
        }
        var scale = 1;
        decorSprite.scale.set(scale, scale);
        decorContainer.addChild(decorSprite);
      }
      background.addChild(decorContainer);
      draggingMode.off();
    };

    function createDecorHolder(decorItem) {
      var totalAvailableSlot = InventorySlotService.getTotalAvailableSlot(),
        totalItemInSlot = InventorySlotService.getTotalItemInSlot();

      function onSelectedPath(holder, path) {
        //-- swap item from island to inventory slot if player choose path that contains decor item
        var isPathContainsItem = false;
        for (var idx in Environtments.Atea.decorationItems) {
          var decorationItem = Environtments.Atea.decorationItems[idx];
          if (decorationItem.path.id === path.id) {
            isPathContainsItem = true;
            //-- add this decor to inventory slot 
            InventorySlotService.addItem(decorationItem.decorItem.id);

            //-- remove this decor in this array
            Environtments.Atea.decorationItems.splice(idx, 1);

            break;
          }
        }

        //-- save decor to server with this path
        var item = $w.clone(decorItem);
        item.pathInIsland = path;
        Environtments.Atea.decorationItems.push({
          decorItem: decorItem,
          path: path,
          holder: { x: holder.x, y: holder.y, height: holder.height, width: holder.width }
        });

        showDecorInEnvirontment();

        //-- reset holder container 
        background.removeChild(holderContainer);
        holderContainer = new PIXI.Container();
      };

      function isPathAvailable(path) {
        var isPathContainsItem = false;
        for (var idx in Environtments.Atea.decorationItems) {
          var decorationItem = Environtments.Atea.decorationItems[idx];
          if (decorationItem.path.id === path.id) {
            isPathContainsItem = true;
            break;
          }
        }

        if (totalAvailableSlot === totalItemInSlot && isPathContainsItem) {
          return false;
        }

        return true;
      };

      paths.forEach(function (path) {
        if (!path.x) return;
        var activeHolder;
        var isAvailable = isPathAvailable(path);

        if (path.area == decorItem.area && isAvailable) {
          activeHolder = new PIXI.Sprite(resources.enableHolder.texture);
          activeHolder.interactive = true;
          activeHolder.on('click', function () { onSelectedPath(this, path); });
        } else {
          activeHolder = new PIXI.Sprite(resources.disableHolder.texture);
        }

        activeHolder.scale.set(background.scale.x / 1.5, background.scale.y / 1.5);
        activeHolder.position.set(path.x, path.y);
        holderContainer.addChild(activeHolder);
      });
      background.addChild(holderContainer);
    };

    envi.draggingItem = function (decorItem) {
      draggingMode.on();
      toaster.show({
        template: "Choose one of available place",
        duration: 1500,
        noBackdrop: true
      });
      createDecorHolder(decorItem);
    }
    envi.decorationItems = [];

    envi.run = runAnimation;

    return envi;
  };

  function createBlur(container) {
    function showDetailInsland() {
      scopeEnvi.island = activeEnvi;
      scopeEnvi.myPopup = myPopup.show({
        title: activeEnvi.name,
        subTitle: activeEnvi.description,
        templateUrl: 'templates/popup-detail-environtment.html',
        scope: scopeEnvi
      });
    };
    var playerInfo = $w.izyObject('PlayerInfo').getOne();

    if (Number(playerInfo.currentEnvirontment) >= Number(activeEnvi.id)) {
      return;
    }
    var sprite = new PIXI.Sprite(resources.blurbg.texture);
    sprite.alpha = 0.8;
    container.addChild(sprite);

    var locked = new PIXI.Sprite(resources.locked.texture);
    locked.x = (sprite.width * 50 / 100) - (locked.width / 2);
    locked.y = (sprite.height * 50 / 100) - (locked.height / 1.5);

    locked.interactive = true;

    locked.on('tap', showDetailInsland);

    container.addChild(locked);
  };

  function getWelcomeTemplateIsland() {
    var playerInfo = $w.izyObject('PlayerInfo').getOne(),
      top = '',
      middle = '',
      bottom = '',
      nextIsland = getIsland(Number(activeEnvi.id) + 1),
      prevIsland = getIsland(Number(activeEnvi.id) - 1);
    if (nextIsland.name) {
      top = '<div >Swipe Down to ' + nextIsland.name + '</div> <img src="animation/SwipeDown.gif" style="width:20vw;height:auto;">';
    }
    if (prevIsland.name) {
      bottom = '<img src="animation/SwipeUp.gif" style="width:20vw;height:auto;"><div>Swipe Up to ' + prevIsland.name + '</div>';
    }

    if (Number(playerInfo.currentEnvirontment) < Number(activeEnvi.id)) {
      middle = '<div style="font-size:20px;margin:50% 0;opacity:0;">Welcome to  ' + activeEnvi.name + ' &nbsp;</div>';
    } else {
      middle = '<div style="font-size:20px;margin:50% 0;">Welcome to ' + activeEnvi.name + '</div>';
    }


    return ('<div style="height:20vh;position:relative;display:block;"><div style="position:absolute;bottom:0;display:block;width:100%;">' + top + '</div></div>' + middle + '<div style="height:20vh;">' + bottom + '</div>');
  };

  function swithActiveEnvi() {
    var playerInfo = $w.izyObject('PlayerInfo').getOne();
    if (Number(playerInfo.currentEnvirontment) < Number(activeEnvi.id)) {
      draggingMode.atUnAvailableIsland();
    } else {
      draggingMode.atAvailableIsland();
    }

    switch (activeEnvi.name) {
      case 'Atea':
        Environtments.Atea = Atea();
        Environtments.Atea.run();
        break;
      case 'Oidur':
        Environtments.Oidur = Oidur();
        Environtments.Oidur.run();
        break;
      case 'Frusht':
        Environtments.Frusht = Frusht();
        Environtments.Frusht.run();
        break;
      case 'Routh':
        Environtments.Routh = Routh();
        Environtments.Routh.run();
        break;
    };
  };

  function PurchasingIsland() {
    var playerInfo = $w.izyObject('PlayerInfo').getOne();
    var islandToBuy = getIsland(activeEnvi.id);

    function onReadyBuyIsland() {
      //-- update player info
      playerInfo.currentEnvirontment = islandToBuy.id;
      playerInfo.diamondBalance -= islandToBuy.price.value;
      $w.izyObject('PlayerInfo').store(playerInfo);

      _playerInfo = playerInfo;
      loadIslandImage();
      myPopup.close();
      aPopup.alert('Success to expand ' + islandToBuy.name);
    };

    //-- validate diamond
    if (Number(playerInfo.diamondBalance) < Number(islandToBuy.price.value)) {
      aPopup.alert("You don't have enough diamond.");
      return;
    }


    //-- validate EP
    if (parseInt(playerInfo.enviPoint) < parseInt(islandToBuy.requiredEP)) {
      aPopup.alert('Required ' + islandToBuy.requiredEP + ' EP to expand ' + islandToBuy.name);
      return;
    }

    aPopup.confirm('Expand to ' + islandToBuy.name + ' ?', "Confirmation", ['OK', 'Try Later']).then(function (btnIndex) {
      if (btnIndex == 1) {
        console.log('purchased');
        onReadyBuyIsland();
      }
    });


  };



  function onChangeActiveEnvirontment(nextOrPrev) {
    var changedId;
    if (nextOrPrev === 'next') {
      //console.log('on swipe down');
      changedId = Number(activeEnvi.id) + 1;
      if (changedId > $w.jsonData.island.length) return;
    };
    if (nextOrPrev === 'prev') {
      //console.log('on swipe up');
      changedId = Number(activeEnvi.id) - 1;
      if (changedId <= 0) return;
    };
    $w.gmLoading.show(function () { });
    activeEnvi = getIsland(changedId);
    swithActiveEnvi();
    $w.enviLoading.show({ template: getWelcomeTemplateIsland(), duration: 2500 });

  };

  angular.module('gamesapp').controller('IslandCtrl', ['$scope', '$rootScope', '$ionicLoading', '$ionicPopup', 'AppService',
    function ($scope, $rootScope, $ionicLoading, $ionicPopup, AppService) {
      //-- declare variables

      $w.GameApp.IslandEnviAnim.setup($ionicLoading, $ionicPopup, $scope);

      $scope.myPopup = {};
      $scope.island = {};

      $scope.openEnvirontment = function (environtmentId) {
        var playerInfo = $w.izyObject('PlayerInfo').getOne();
        var IslandEnviAnim = $w.GameApp.IslandEnviAnim;
        if (Number(playerInfo.currentEnvirontment) < Number(environtmentId)) {
          IslandEnviAnim.openDetailEnvirontment(environtmentId);
        } else {
          IslandEnviAnim.enterEnvirontment(environtmentId);
        }
      };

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

        if (swiperDecoration) {
          swiperDecoration.destroy();
        }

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
      };

      function getDecorItem(id) {
        for (var i in $w.jsonData.decoration) {
          if ($w.jsonData.decoration[i].id == id) {
            return $w.jsonData.decoration[i];
          }
        }
        return {};
      };

      function getEquipItem(id) {
        for (var i in jsonData.equipment) {
          if (jsonData.equipment[i].id == id) {
            return jsonData.equipment[i];
          }
        }
        return {};
      };

      function refresData() {
        $scope.totalAvailableSlot = AppService.inventorySlot.getTotalAvailableSlot();
        $scope.totalItemInSlot = AppService.inventorySlot.getTotalItemInSlot();
        $scope.inventorySlot = AppService.inventorySlot.fetchAll();

        $scope.isCanBuySlot = ($scope.totalAvailableSlot >= $scope.inventorySlot.length) ? false : true;

        $scope.decorationData = ($w.jsonData.decoration).sort(sortById);
        $scope.equipmentData = ($w.jsonData.equipment).sort(sortById);
      };

      $scope.decorationData = {};
      $scope.equipmentData = {};

      $scope.totalAvailableSlot = AppService.inventorySlot.getTotalAvailableSlot();
      $scope.totalItemInSlot = AppService.inventorySlot.getTotalItemInSlot();
      $scope.inventorySlot = AppService.inventorySlot.fetchAll();

      $scope.swapToEnvi = function (slotId) {
        var slot = AppService.inventorySlot.getSlot(slotId);
        if (slot.isEmpty) {
          return;
        }
        var envi = {};
        if (activeEnvi.name == 'Atea') {
          envi = Environtments.Atea;
        }
        var decor = getDecorItem(slot.activeDecorId);
        //-- remove decor item in this inventory slot
        slot.activeDecorId = 0;
        slot.isEmpty = 1;
        AppService.inventorySlot.save(slot);
        $scope.closeMenu();
        envi.draggingItem(decor);
        refresData();
      };
      $scope.setTabMenu = function (tabId) {
        if ($('#gameTabMenu #tab' + tabId).hasClass('active')) {
          //return;
        }
        $('#gameTabMenu .col').removeClass('active');
        $('#gameTabMenu #tab' + tabId).addClass('active');

        $('.tab-content').hide();
        $('#tabcontent_' + tabId).show();
      };
      $scope.backtoHome = function () {
        $('#gameLayout').hide();
        $('map').imageMapResize();

        renderer.destroy();


        // -- change sfx
        $w.MySounds.bgm2().pause();
        $w.MySounds.bgm1().play();

      };
      $scope.openMenu = function () {
        $('#menu-backdrop').addClass('active');
        $('#bottonMenu').hide();
        $('#gameMenu').show();

        refresData();

        $scope.setTabMenu(1);
        $w.setTimeout(function () {
          fixLayoutContent();
          initializeSwiper();
        }, 300);
      };
      $scope.closeMenu = function () {
        $('#bottonMenu').show();
        $('#gameMenu').hide();
        $('#menu-backdrop').removeClass('active');
      };
      $scope.purchaseDecoration = function (decorId) {
        var decor = getDecorItem(decorId);
        var playerInfo = izyObject('PlayerInfo').getOne();

        //-- validate diamond
        if (playerInfo.diamondBalance < decor.price) {
          /*
          $ionicPopup.alert({
            title: 'Alert',
            template: 'You dont have enough diamond.'
          });
          */
          aPopup.alert("You dont have enough diamond.");
          return;
        }

        var envi = {};
        if (activeEnvi.name == 'Atea') {
          envi = Environtments.Atea;
        }
        envi = Environtments[activeEnvi['name']];

        //-- validate decor can put in island or not, and then inventory slot full or not
        var maxLand = 5,
          maxAir = 1,
          totalDecorInLand = 0,
          totalDecorInAir = 0,
          totalItem = 0,
          maxItem = 0;
        for (var i in envi.decorationItems) {
          var path = envi.decorationItems[i].path;
          if (path.area == 'land') {
            totalDecorInAir += 1;
          }
          if (path.area == 'air') {
            totalDecorInLand += 1;
          }
        }
        if (decor.area == 'land') {
          maxItem = maxLand;
          totalItem = totalDecorInLand;
        } else {
          maxItem = maxAir;
          totalItem = totalDecorInAir;
        }
        $scope.totalAvailableSlot = AppService.inventorySlot.getTotalAvailableSlot();
        $scope.totalItemInSlot = AppService.inventorySlot.getTotalItemInSlot();
        if (totalItem == maxItem && $scope.totalAvailableSlot == $scope.totalItemInSlot) {
          /*$ionicPopup.alert({
            title: 'Alert',
            template: 'You dont have any slot to save this item !'
          });*/
          aPopup.alert('You dont have any slot to save this item !');
          return;
        }


        /*
        $ionicPopup.confirm({
          title: 'Confirmation',
          template: 'Buy this decoration ?'
        }).then(function(res) {
          if (res) {
            $scope.closeMenu();
            envi.draggingItem(decor);
            refresData();
          }
        });
        */
        aPopup.confirm('Buy this decoration ?', 'Confirmation', ['OK', 'Try Later'])
          .then(function (btnIndex) {
            if (btnIndex == 1) {
              $scope.closeMenu();
              envi.draggingItem(decor);
              refresData();
            }
          });
      };
      $scope.purchaseEquipment = function (equipId) {
        var item = getEquipItem(equipId);
        console.log(item);
      };
      $scope.buyInventorySlot = function () {
        var price = 20,
          playerInfo = izyObject('PlayerInfo').getOne();

        if ($scope.totalAvailableSlot === 25) return;

        //-- validate diamond
        if (playerInfo.diamondBalance < price) {
          $ionicPopup.alert({
            title: 'Alert',
            template: 'You dont have enough diamond.'
          });
          return;
        }

        //-- confirmation dialog
        $cordovaDialogs.confirm('Buy 5 slots ?', 'Confirmation', ['OK', 'Try Later'])
          .then(function (buttonIndex) {
            // no button = 0, 'OK' = 1, 'Cancel' = 2
            var btnIndex = buttonIndex;
            if (buttonIndex !== 1) return;

            playerInfo.diamondBalance -= 20;
            izyObject('PlayerInfo').store(playerInfo);
            AppService.inventorySlot.purchaseFiveSlot();
            refresData();
          });

      };
      $scope.onSwipeInActiveEnvi = function (nextOrPrev) {
        var changedId;
        if (nextOrPrev === 'next') {
          //console.log('on swipe down');
          changedId = Number(activeEnvi.id) + 1;
          if (changedId > $w.jsonData.island.length) return;
        };
        if (nextOrPrev === 'prev') {
          //console.log('on swipe up');
          changedId = Number(activeEnvi.id) - 1;
          if (changedId <= 0) return;
        };

        //$ionicLoading.show();
        $w.gmLoading.show(function () { });
        activeEnvi = getIsland(changedId);
        swithActiveEnvi();

        /*
        $ionicLoading.show({
          template: getWelcomeTemplateIsland(),
          duration: 50000,
          noBackdrop: true
        });
        */
        $w.enviLoading.show({ template: getWelcomeTemplateIsland(), duration: 2500 });
      };

      $scope.PurchasingIsland = PurchasingIsland;

      $('#menu-backdrop.active').click(function () {
        $scope.closeMenu();
      });

      myPopup = $ionicPopup;
      scopeEnvi = $scope;
      toaster = $ionicLoading;
      $scope.setTabMenu(1);

      /*
      $w.setTimeout(function() {
        $('map').imageMapResize();
      }, 3000);
      */

      $scope.PurchasingIsland = PurchasingIsland;


    }
  ]);

  ng.module('gamesapp').controller('EnvirontmentCtrl', ['$scope', '$rootScope', '$ionicLoading', '$ionicPopup', 'SoundController', 'AppService', '$cordovaDialogs',
    function ($scope, $rootScope, $ionicLoading, $ionicPopup, sound, AppService, $cordovaDialogs) {
      var swiperDecoration, swiperEquipment;
      InventorySlotService = AppService.inventorySlot;
      aPopup = $cordovaDialogs;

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

        if (swiperDecoration) {
          swiperDecoration.destroy();
        }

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
      };

      function getDecorItem(id) {
        for (var i in $w.jsonData.decoration) {
          if ($w.jsonData.decoration[i].id == id) {
            return $w.jsonData.decoration[i];
          }
        }
        return {};
      };

      function getEquipItem(id) {
        for (var i in jsonData.equipment) {
          if (jsonData.equipment[i].id == id) {
            return jsonData.equipment[i];
          }
        }
        return {};
      };

      function refresData() {
        $scope.totalAvailableSlot = AppService.inventorySlot.getTotalAvailableSlot();
        $scope.totalItemInSlot = AppService.inventorySlot.getTotalItemInSlot();
        $scope.inventorySlot = AppService.inventorySlot.fetchAll();

        $scope.isCanBuySlot = ($scope.totalAvailableSlot >= $scope.inventorySlot.length) ? false : true;

        $scope.decorationData = ($w.jsonData.decoration).sort(sortById);
        $scope.equipmentData = ($w.jsonData.equipment).sort(sortById);
      };

      $scope.decorationData = {};
      $scope.equipmentData = {};

      $scope.totalAvailableSlot = AppService.inventorySlot.getTotalAvailableSlot();
      $scope.totalItemInSlot = AppService.inventorySlot.getTotalItemInSlot();
      $scope.inventorySlot = AppService.inventorySlot.fetchAll();

      $scope.swapToEnvi = function (slotId) {
        var slot = AppService.inventorySlot.getSlot(slotId);
        if (slot.isEmpty) {
          return;
        }
        var envi = {};
        if (activeEnvi.name == 'Atea') {
          envi = Environtments.Atea;
        }
        var decor = getDecorItem(slot.activeDecorId);
        //-- remove decor item in this inventory slot
        slot.activeDecorId = 0;
        slot.isEmpty = 1;
        AppService.inventorySlot.save(slot);
        $scope.closeMenu();
        envi.draggingItem(decor);
        refresData();
      };
      $scope.setTabMenu = function (tabId) {
        if ($('#gameTabMenu #tab' + tabId).hasClass('active')) {
          //return;
        }
        $('#gameTabMenu .col').removeClass('active');
        $('#gameTabMenu #tab' + tabId).addClass('active');

        $('.tab-content').hide();
        $('#tabcontent_' + tabId).show();
      };
      $scope.backtoHome = function () {
        $('#gameLayout').hide();
        $('map').imageMapResize();

        renderer.destroy();


        // -- change sfx
        $w.MySounds.bgm2().pause();
        $w.MySounds.bgm1().play();

      };
      $scope.openMenu = function () {
        $('#menu-backdrop').addClass('active');
        $('#bottonMenu').hide();
        $('#gameMenu').show();

        refresData();

        $scope.setTabMenu(1);
        $w.setTimeout(function () {
          fixLayoutContent();
          initializeSwiper();
        }, 300);
      };
      $scope.closeMenu = function () {
        $('#bottonMenu').show();
        $('#gameMenu').hide();
        $('#menu-backdrop').removeClass('active');
      };
      $scope.purchaseDecoration = function (decorId) {
        var decor = getDecorItem(decorId);
        var playerInfo = izyObject('PlayerInfo').getOne();

        //-- validate diamond
        if (playerInfo.diamondBalance < decor.price) {
          /*
          $ionicPopup.alert({
            title: 'Alert',
            template: 'You dont have enough diamond.'
          });
          */
          aPopup.alert("You dont have enough diamond.");
          return;
        }

        var envi = {};
        if (activeEnvi.name == 'Atea') {
          envi = Environtments.Atea;
        }
        envi = Environtments[activeEnvi['name']];

        //-- validate decor can put in island or not, and then inventory slot full or not
        var maxLand = 5,
          maxAir = 1,
          totalDecorInLand = 0,
          totalDecorInAir = 0,
          totalItem = 0,
          maxItem = 0;
        for (var i in envi.decorationItems) {
          var path = envi.decorationItems[i].path;
          if (path.area == 'land') {
            totalDecorInAir += 1;
          }
          if (path.area == 'air') {
            totalDecorInLand += 1;
          }
        }
        if (decor.area == 'land') {
          maxItem = maxLand;
          totalItem = totalDecorInLand;
        } else {
          maxItem = maxAir;
          totalItem = totalDecorInAir;
        }
        $scope.totalAvailableSlot = AppService.inventorySlot.getTotalAvailableSlot();
        $scope.totalItemInSlot = AppService.inventorySlot.getTotalItemInSlot();
        if (totalItem == maxItem && $scope.totalAvailableSlot == $scope.totalItemInSlot) {
          /*$ionicPopup.alert({
            title: 'Alert',
            template: 'You dont have any slot to save this item !'
          });*/
          aPopup.alert('You dont have any slot to save this item !');
          return;
        }


        /*
        $ionicPopup.confirm({
          title: 'Confirmation',
          template: 'Buy this decoration ?'
        }).then(function(res) {
          if (res) {
            $scope.closeMenu();
            envi.draggingItem(decor);
            refresData();
          }
        });
        */
        aPopup.confirm('Buy this decoration ?', 'Confirmation', ['OK', 'Try Later'])
          .then(function (btnIndex) {
            if (btnIndex == 1) {
              $scope.closeMenu();
              envi.draggingItem(decor);
              refresData();
            }
          });
      };
      $scope.purchaseEquipment = function (equipId) {
        var item = getEquipItem(equipId);
        console.log(item);
      };
      $scope.buyInventorySlot = function () {
        var price = 20,
          playerInfo = izyObject('PlayerInfo').getOne();

        if ($scope.totalAvailableSlot === 25) return;

        //-- validate diamond
        if (playerInfo.diamondBalance < price) {
          $ionicPopup.alert({
            title: 'Alert',
            template: 'You dont have enough diamond.'
          });
          return;
        }

        //-- confirmation dialog
        $cordovaDialogs.confirm('Buy 5 slots ?', 'Confirmation', ['OK', 'Try Later'])
          .then(function (buttonIndex) {
            // no button = 0, 'OK' = 1, 'Cancel' = 2
            var btnIndex = buttonIndex;
            if (buttonIndex !== 1) return;

            playerInfo.diamondBalance -= 20;
            izyObject('PlayerInfo').store(playerInfo);
            AppService.inventorySlot.purchaseFiveSlot();
            refresData();
          });

      };
      $scope.onSwipeInActiveEnvi = function (nextOrPrev) {
        var changedId;
        if (nextOrPrev === 'next') {
          //console.log('on swipe down');
          changedId = Number(activeEnvi.id) + 1;
          if (changedId > $w.jsonData.island.length) return;
        };
        if (nextOrPrev === 'prev') {
          //console.log('on swipe up');
          changedId = Number(activeEnvi.id) - 1;
          if (changedId <= 0) return;
        };

        //$ionicLoading.show();
        $w.gmLoading.show(function () { });
        activeEnvi = getIsland(changedId);
        swithActiveEnvi();

        /*
        $ionicLoading.show({
          template: getWelcomeTemplateIsland(),
          duration: 50000,
          noBackdrop: true
        });
        */
        $w.enviLoading.show({ template: getWelcomeTemplateIsland(), duration: 2500 });
      };

      $scope.PurchasingIsland = PurchasingIsland;

      $('#menu-backdrop.active').click(function () {
        $scope.closeMenu();
      });

      myPopup = $ionicPopup;
      scopeEnvi = $scope;
      toaster = $ionicLoading;
      $scope.setTabMenu(1);
      //window.setTimeout($scope.openMenu, 1000);
    }
  ]);

  // $w.Environtments = Environtments;
  // $w.setTimeout(function() {
  //   $w.initializeData(function() {
  //     _playerIsland = $w.jsonData.island;
  //     IslandServices = _IslandServices();

  //     Environtments.Atea = Atea();
  //     Environtments.Atea.run();

  //     var el = $w.document.getElementById('environtment-1');
  //     // $w.swipeDetector(el, function(swipedir) {
  //     //   if (swipedir == 'down') {
  //     //     onChangeActiveEnvirontment('next');
  //     //   } else if (swipedir == 'up') {
  //     //     onChangeActiveEnvirontment('prev');
  //     //   }
  //     // });
  //     loadIslandImage();
  //   });
  // }, 5000);
})(this.angular, this.jQuery, window, this.PIXI, this.Swiper);