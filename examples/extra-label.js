(function () {
  /**
   * Create a range input that controls the opacity of `layer`
   */
  function createOpacitySlider(layer) {
    var slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '1';
    slider.step = '0.05';
    slider.value = String(layer.getOpacity());
    slider.title = 'Opacity';
    slider.oninput = function () {
      layer.setOpacity(Number(slider.value));
    };
    return slider;
  }

  var states = new ol.layer.Image({
    title: 'States',
    source: new ol.source.ImageArcGISRest({
      ratio: 1,
      params: { LAYERS: 'show:2' },
      url:
        'https://sampleserver6.arcgisonline.com/ArcGIS/rest/services/USA/MapServer'
    })
  });
  // The opacity slider is shown below the layer title while the layer is
  // visible. The same element is reused each time the panel is rendered so
  // its value is preserved.
  states.set('extraLabel', createOpacitySlider(states));

  // Any DOM element can be used, for example a legend for a group
  var legend = document.createElement('small');
  legend.textContent = 'Data: ArcGIS sample server';

  var map = new ol.Map({
    target: 'map',
    layers: [
      new ol.layer.Group({
        title: 'Base maps',
        layers: [
          new ol.layer.Tile({
            title: 'OSM',
            type: 'base',
            source: new ol.source.OSM()
          })
        ]
      }),
      new ol.layer.Group({
        title: 'Overlays',
        extraLabel: legend,
        layers: [states]
      })
    ],
    view: new ol.View({
      center: ol.proj.transform([-80.789, 37.926], 'EPSG:4326', 'EPSG:3857'),
      zoom: 5
    })
  });

  var layerSwitcher = new ol.control.LayerSwitcher({
    activationMode: 'click',
    startActive: true
  });
  map.addControl(layerSwitcher);
})();
