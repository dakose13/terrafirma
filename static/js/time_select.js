function get_month_name(date){
    var month = date.getMonth();
    var months=new Array(12);
    months[0]="January";
    months[1]="February";
    months[2]="March";
    months[3]="April";
    months[4]="May";
    months[5]="June";
    months[6]="July";
    months[7]="August";
    months[8]="September";
    months[9]="October";
    months[10]="November";
    months[11]="December";
    return months[month];
}

function daysInMonth(month,year) {
    return new Date(year, month, 0).getDate();
}

function set_time_slot_date(date){
    var total_days = daysInMonth(time_slot_date.getMonth()+1,time_slot_date.getFullYear());
    if (date<1){
        time_slot_date.setDate(1);
    }
    else if (date>(total_days-5))
    {
        time_slot_date.setDate(total_days-4);
    }
    else
    {
        time_slot_date.setDate(date);
    }
}

var time_slot_date = new Date();
set_time_slot_date(time_slot_date.getDate());

var time_slot_ajax = false;
var loading_paypal = false;

function show_five_days() {
    var total_days = daysInMonth(time_slot_date.getMonth()+1,time_slot_date.getFullYear());
    var day = time_slot_date.getDate();
    var temp_day = new Date(time_slot_date.getFullYear(), time_slot_date.getMonth(), day);
    
    $('table.time-slots').fadeOut(function(){
        $('table.time-slots td').hide();
        $('table.time-slots td').removeClass('last');
        
        var last_marker=5;
        for(i=0;i<5;i++)
        {
            if((day+i)>total_days)
            {
                break;
            }
            temp_day.setDate(day+i);
            last_marker--;
            if (last_marker==0)
            {
                $('td.time-slot-'+(day+i)).addClass('last');
            }
            $('td.time-slot-'+(day+i)).show();
        }
        if(time_slot_ajax)
        {
            $('table.time-slots').show();
            time_slot_ajax = false;
        }
        else
        {
            $('table.time-slots').css('opacity',0);
            $('table.time-slots').show();
            if ($('table.time-slots').height()<300)
            {
                $('.loading-table').animate({
                    height:'285px'
                });
            }
            else
            {
                $('.loading-table').animate({
                    height:($('table.time-slots').height()-15)+'px'
                });
            }
            
            $('.loading-area').animate({
                height:$('table.time-slots').css('height')
            });
            $('.selection-area').animate({
                height:$('table.time-slots').css('height')
            }, function(){
                $('table.time-slots').animate({
                    opacity:100
                },function(){
                    time_slot_ajax = false;
                });
            });
        }
        
        
    });
    
}

function update_time_slots(){
    time_slot_ajax = true;
    $('.loading-area').fadeIn(function() {
        $('.loading-statement').fadeIn();
        $('.loading-sprite').fadeIn(function(){
            $('.loading-sprite').spStart();
            Dajaxice.core.get_timeslots(function(data){
                if (data['month']!=time_slot_date.getMonth()+1||data['year']!=time_slot_date.getFullYear()||!time_slot_ajax)
                {
                    return;
                }
                $('table.time-slots td').remove();
                var first_day = new Date(time_slot_date.getFullYear(), time_slot_date.getMonth(), 1);
                var weekday = first_day.getDay();
                var weekdays=new Array(7);
                weekdays[0]="Sunday";
                weekdays[1]="Monday";
                weekdays[2]="Tuesday";
                weekdays[3]="Wednesday";
                weekdays[4]="Thursday";
                weekdays[5]="Friday";
                weekdays[6]="Saturday";
                var total_days = daysInMonth(time_slot_date.getMonth()+1,time_slot_date.getFullYear());
                for (i=1; i<=total_days; i++)
                {
                    $('tr.day').append('<td class="time-slot-'+i+'">'+weekdays[weekday%7]+'</td>');
                    $('tr.date').append('<td class="time-slot-'+i+'">'+(time_slot_date.getMonth()+1)+'.'+i+'.'+time_slot_date.getFullYear()+'</td>');
                    $('tr.morning').append('<td class="time-slot-'+i+'"><span class="time-category">Morning</span><ul></ul></td>');
                    $('tr.afternoon').append('<td class="time-slot-'+i+'"><span class="time-category">Afternoon</span><ul></ul></td>');
                    $('tr.evening').append('<td class="time-slot-'+i+'"><span class="time-category">Evening</span><ul></ul></td>');
                    
                    weekday++;
                }
                
                for (var i = 0; i < data['time_slots'].length; i++)
                {
                    $('tr.'+data['time_slots'][i]['section']+' td.time-slot-'+data['time_slots'][i]['day']+' ul').append('<li><span class="time-range">'+data['time_slots'][i]['time']+'</span><span class="book-text">Book ›</span>'+data['time_slots'][i]['form']+'<span class="slot-date">'+data['time_slots'][i]['date']+'</span><span class="time-start">'+data['time_slots'][i]['time_start']+'</span><span class="time-end">'+data['time_slots'][i]['time_end']+'</span></li>');
                    
                }
                $('table.time-slots tr td ul li form').append('<input type="submit" value="Book">');
                $('table.time-slots tr td ul li form').submit(function(event) {
                    loading_paypal = true;
                    $('.loading-area').fadeIn(function() {
                        $('.loading-statement').html("Loading Paypal");
                        $('.loading-statement').fadeIn();
                        $('.loading-sprite').fadeIn(function(){
                            $('.loading-sprite').spStart();
                        });
                    });
                    if ($(this).find("#id_invoice").val()=="")
                    {
                        $(this).addClass("paypal-submitted");
                        Dajaxice.core.book_appointment(function(data){
                            $("form.paypal-submitted input[name='invoice']").val(data.invoice);
                            $("form.paypal-submitted").submit();
                        },{
                            "date":$(this).parent().find(".slot-date").text(),
                            "time_start":$(this).parent().find(".time-start").text(),
                            "time_end":$(this).parent().find(".time-end").text(), 
                            "type":$(".type-id").text(),
                        });
                        event.preventDefault();
                    }
                });
                $('table.time-slots td ul li form input[type=image]').remove();
                show_five_days();
            },{
                "month": time_slot_date.getMonth()+1,
                "year": time_slot_date.getFullYear(),
                "type_id": $('.type-information').attr("id").slice(5)
            });
        });
    });
}


$(document).ready(function(){
    $('table.time-slots td').remove();
    
    $('.loading-sprite').sprite({
        fps: 1,
        no_of_frames: 7,
        on_last_frame: function(obj) {
            if(!time_slot_ajax && !loading_paypal)
            {
                obj.spStop(true);
                if ($('table.time-slots').height()<300)
                {
                    $('.loading-table').animate({
                        height:'285px'
                    });
                }
                else
                {
                    $('.loading-table').animate({
                        height:($('table.time-slots').height()-15)+"px"
                    });
                }
                $('.loading-area').animate({
                    height:$('table.time-slots').css('height')
                });
                $('.selection-area').animate({
                    height:$('table.time-slots').css('height')
                });
                $('.loading-statement').fadeOut();
                $('.loading-sprite').fadeOut(function(){
                    $('.loading-area').fadeOut();
                });
            }
        }
    });
    $('.loading-sprite').spStart();

    $('.circle-button-left, .circle-button-right').each(function() {
        $(this).mousedown(function() {
            $(this).addClass('clicked');
        });
        $(this).mouseup(function() {
            $(this).removeClass('clicked');
        });
        $(this).mouseout(function() {
            $(this).removeClass('clicked');
        });
    });
    
    $('#month-prev').click(function() {
        var month = time_slot_date.getMonth();
        var year = time_slot_date.getFullYear();
        if (month == 0)
        {
            time_slot_date.setMonth(11);
            time_slot_date.setFullYear(year-1);
        }
        else
        {
            time_slot_date.setMonth(month-1);
        }
        set_time_slot_date(1);
        $('.month-name').empty();
        $('.month-name').html(get_month_name(time_slot_date)+" "+time_slot_date.getFullYear());
        update_time_slots();
    });
    $('#month-next').click(function() {
        var month = time_slot_date.getMonth();
        var year = time_slot_date.getFullYear();
        if (month == 11)
        {
            time_slot_date.setMonth(0);
            time_slot_date.setFullYear(year+1);
        }
        else
        {
            time_slot_date.setMonth(month+1);
        }
        set_time_slot_date(1);
        $('.month-name').empty();
        $('.month-name').html(get_month_name(time_slot_date)+" "+time_slot_date.getFullYear());
        update_time_slots();
    });
    $('#days-prev').click(function() {
        set_time_slot_date(time_slot_date.getDate()-5);
        show_five_days();
    });
    $('#days-next').click(function() {
        set_time_slot_date(time_slot_date.getDate()+5);
        show_five_days();
    });
    
    $('.month-name').html(get_month_name(time_slot_date)+" "+time_slot_date.getFullYear());
    update_time_slots();
});