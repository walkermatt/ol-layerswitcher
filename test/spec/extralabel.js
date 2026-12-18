describe('ol.control.LayerSwitcher extraLabel', function () {
  var map, target, panel, layerExtra, groupExtra;

  function createTileLayer(options) {
    return new ol.layer.Tile(
      Object.assign(
        {
          source: new ol.source.TileDebug({
            projection: 'EPSG:3857',
            tileGrid: ol.tilegrid.createXYZ({
              maxZoom: 22
            })
          })
        },
        options
      )
    );
  }

  function extraLabelContainer(title) {
    return jQuery('label:contains("' + title + '")', panel)
      .first()
      .siblings('.layer-switcher-extra-label')
      .get(0);
  }

  beforeEach(function () {
    target = document.createElement('div');
    document.body.appendChild(target);
    panel = document.createElement('div');
    document.body.appendChild(panel);
    layerExtra = document.createElement('input');
    layerExtra.type = 'range';
    groupExtra = document.createElement('span');
    groupExtra.textContent = 'Group legend';
    map = new ol.Map({
      target: target,
      layers: [
        new ol.layer.Group({
          title: 'Overlays',
          extraLabel: groupExtra,
          layers: [
            createTileLayer({
              title: 'Foo',
              extraLabel: layerExtra
            }),
            createTileLayer({
              title: 'Bar'
            })
          ]
        })
      ]
    });
  });

  afterEach(function () {
    document.body.removeChild(target);
    document.body.removeChild(panel);
    map = null;
    target = null;
    panel = null;
  });

  it('renders the extraLabel of a layer after its label', function () {
    ol.control.LayerSwitcher.renderPanel(map, panel);
    var container = extraLabelContainer('Foo');
    expect(container).to.be.ok();
    expect(container.firstChild).to.be(layerExtra);
    expect(container.previousSibling.tagName).to.be('LABEL');
    expect(container.style.display).to.be('');
    expect(extraLabelContainer('Bar')).to.be(undefined);
  });

  it('renders the extraLabel of a group before its child layers', function () {
    ol.control.LayerSwitcher.renderPanel(map, panel);
    var container = extraLabelContainer('Overlays');
    expect(container.firstChild).to.be(groupExtra);
    expect(container.nextSibling.tagName).to.be('UL');
  });

  it('does not include the extraLabel in the label text', function () {
    ol.control.LayerSwitcher.renderPanel(map, panel);
    var label = jQuery('label:contains("Overlays")', panel).get(0);
    expect(label.textContent).to.be('Overlays');
  });

  it('hides the extraLabel while the layer is not visible', function () {
    getLayerByTitle(map, 'Foo').setVisible(false);
    // With the default groupSelectStyle ('children') a group is only hidden
    // when all of its children are hidden
    getLayerByTitle(map, 'Bar').setVisible(false);
    ol.control.LayerSwitcher.renderPanel(map, panel);
    expect(getLayerByTitle(map, 'Overlays').getVisible()).to.be(false);
    expect(extraLabelContainer('Foo').style.display).to.be('none');
    expect(extraLabelContainer('Overlays').style.display).to.be('none');
    expect(layerExtra.style.display).to.be('');
  });

  it('updates visibility when the layer checkbox is toggled', function () {
    ol.control.LayerSwitcher.renderPanel(map, panel);
    getElmByTitle(panel, 'Foo').click();
    expect(getLayerByTitle(map, 'Foo').getVisible()).to.be(false);
    expect(extraLabelContainer('Foo').style.display).to.be('none');
    getElmByTitle(panel, 'Foo').click();
    expect(extraLabelContainer('Foo').style.display).to.be('');
  });

  it('reuses the same element when re-rendering', function () {
    ol.control.LayerSwitcher.renderPanel(map, panel);
    layerExtra.value = '25';
    ol.control.LayerSwitcher.renderPanel(map, panel);
    expect(jQuery('.layer-switcher-extra-label', panel).length).to.be(2);
    expect(extraLabelContainer('Foo').firstChild).to.be(layerExtra);
    expect(layerExtra.value).to.be('25');
  });

  it('does not apply the checkbox or button styles to its content', function () {
    var button = document.createElement('button');
    groupExtra.appendChild(button);
    var switcher = new ol.control.LayerSwitcher();
    map.addControl(switcher);
    switcher.showPanel();
    var checkbox = getElmByTitle(switcher.element, 'Foo');
    expect(getComputedStyle(checkbox).position).to.be('absolute');
    expect(getComputedStyle(layerExtra).position).to.be('static');
    expect(layerExtra.getBoundingClientRect().width).to.be.greaterThan(
      checkbox.getBoundingClientRect().width
    );
    expect(getComputedStyle(button).display).not.to.be('none');
    expect(getComputedStyle(button).position).to.be('static');
    map.removeControl(switcher);
  });
});
