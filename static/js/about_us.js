$(document).ready(function() {
    $('#nav-about-us').addClass('current');
    $('p.big-paragraph a').click(function (e) {
        e.preventDefault();
        var splitHref = $(this).attr('href').split('#');
        var href = splitHref[splitHref.length-1];
        $('html, body').stop().animate({
            scrollTop: $('a.anchor[name="'+href+'"]').offset().top
        }, 1000);
    });

});