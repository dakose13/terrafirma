$(document).ready(function() {
    $('#nav-contact').addClass('current');
    
    var styles = [
      {
        "featureType": "road.arterial",
        "stylers": [
          { "color": "#ffffff" }
        ]
      },{
        "featureType": "road.highway",
        "stylers": [
          { "color": "#ffffff" }
        ]
      },{
      }
    ]
    
    var styledMap = new google.maps.StyledMapType(styles,
    {name: "Styled Map"});
    
    var point = new google.maps.LatLng(41.88303,-87.62671);
    var mapOptions = {
        center: point,
        zoom: 16,
        disableDefaultUI: true,
        mapTypeControlOptions: {
            mapTypeIds: [google.maps.MapTypeId.ROADMAP, 'map_style']
        }
    };
    var map = new google.maps.Map(document.getElementById("map_canvas"),mapOptions);
    
    map.mapTypes.set('map_style', styledMap);
    map.setMapTypeId('map_style');
    
    // Sample custom marker code created with Google Map Custom Marker Maker
    // http://powerhut.co.uk/googlemaps/custom_markers.php
    
    var image = new google.maps.MarkerImage(
        $('#marker').attr('src'),
        new google.maps.Size(52,56),
        new google.maps.Point(0,0),
        new google.maps.Point(26,56)
    );

    var shadow = new google.maps.MarkerImage(
        $('#shadow').attr('src'),
        new google.maps.Size(84,56),
        new google.maps.Point(0,0),
        new google.maps.Point(26,56)
    );

    var shape = {
        coord: [27,1,27,2,27,3,27,4,28,5,28,6,29,7,30,8,34,9,36,10,37,11,37,12,38,13,38,14,38,15,38,16,42,17,44,18,45,19,45,20,46,21,46,22,46,23,46,24,47,25,47,26,48,27,49,28,50,29,50,30,50,31,49,32,48,33,47,34,47,35,46,36,46,37,46,38,46,39,45,40,44,41,43,42,41,43,38,44,38,45,38,46,38,47,37,48,36,49,35,50,33,51,29,52,28,53,27,54,24,54,23,53,22,52,18,51,16,50,14,49,14,48,13,47,13,46,12,45,12,44,9,43,7,42,6,41,6,40,5,39,5,38,4,37,4,36,4,35,4,34,3,33,2,32,1,31,1,30,1,29,1,28,3,27,4,26,4,25,4,24,4,23,5,22,5,21,5,20,6,19,7,18,9,17,12,16,12,15,12,14,13,13,13,12,14,11,15,10,17,9,21,8,22,7,23,6,23,5,23,4,23,3,24,2,24,1,27,1],
        type: 'poly'
    };

    var marker = new google.maps.Marker({
        draggable: false,
        raiseOnDrag: false,
        icon: image,
        shadow: shadow,
        shape: shape,
        map: map,
        position: point
    });
    
    var boxText = document.createElement("div");
    boxText.style.cssText = "border: 1px solid black; margin-top: 8px; background: yellow; padding: 5px;";
    boxText.innerHTML = "City Hall, Sechelt<br>British Columbia<br>Canada";
            
    var myOptions = {
             content: boxText
            ,disableAutoPan: false
            ,maxWidth: 0
            ,pixelOffset: new google.maps.Size(-140, 0)
            ,zIndex: null
            ,boxStyle: { 
              background: "url('tipbox.gif') no-repeat"
              ,opacity: 0.75
              ,width: "280px"
             }
            ,closeBoxMargin: "10px 2px 2px 2px"
            ,closeBoxURL: "http://www.google.com/intl/en_us/mapfiles/close.gif"
            ,infoBoxClearance: new google.maps.Size(1, 1)
            ,isHidden: false
            ,pane: "floatPane"
            ,enableEventPropagation: false
    };
});