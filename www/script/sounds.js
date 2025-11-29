(function (angular, $) {
  angular.module('gamesapp').factory('SoundController', ['$ionicPlatform', '$timeout', '$cordovaNativeAudio', SoundController]);

  function SoundController($ionicPlatform, $timeout, $cordovaNativeAudio) {
    var vm = this;
    if (window.plugins && window.plugins.NativeAudio) {
      return {
        play: function (a, b) { },
        stop: function (a) { }
      }
    }
    $ionicPlatform.ready(function () {
      if (window.plugins && window.plugins.NativeAudio) {
        // all calls to $cordovaNativeAudio return promises
        $cordovaNativeAudio.preloadComplex('environtment', 'asset/audio/Monkey-Island-Band_Looping.mp3').then(function (msg) {
          console.log(msg);
        });

      }

    });

    vm.play = function (sound, isLoop) {
      if (isLoop) {
        $cordovaNativeAudio.loop(sound);
      } else {
        $cordovaNativeAudio.play(sound);
      }

    };
    vm.stop = function (sound) {
      $cordovaNativeAudio.stop(sound);
    };
    return vm;
  }
})(angular, jQuery);