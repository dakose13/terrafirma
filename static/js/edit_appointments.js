$(function() {
    var MONTH_NAME_LIST = [
        "January", "February", "March",
        "April", "May", "June",
        "July", "August", "September",
        "October", "November", "December"
    ];
    var SELECTED_DATE_CLASS = "selected_date"
    var SELECTED_DATE_EVENT_CLASS = "selected_date_event"
    var SELECTED_TIME_CLASS = "selected_time"
    var START_TIME_FORM_NAME = "start"
    var END_TIME_FORM_NAME = "end"
    var DATE_FORM_NAME = "date"
    var START_FORM_NAME = "time_start"
    var END_FORM_NAME = "time_end"
    var APPOINTMENT_CONFLICT_CLASS = "appointment_conflict"
    var CHOICE_ORIGIN_INTERNAL = 1
    var CHOICE_ORIGIN_EXTERNAL = 2
    var MANAGE_HASH_FRAGMENT = "#manage"
    var MANAGE_APPOINTMENT_HASH_FRAGMENT = "#manage_appointments"
    var MANAGE_WORKHOUR_HASH_FRAGMENT = "#manage_workhours"
    
    var MANAGE_PATIENT_HASH_FRAGMENT = "#manage_patients"
    var MANAGE_APPOINTMENTS_PATIENT_HASH_FRAGMENT = "#manage_appointments_patients"

    var MANAGE_ATYPE_HASH_FRAGMENT = "#manage_atype"
    var MANAGE_APPOINTMENTS_ATYPE_HASH_FRAGMENT = "#manage_appointments_atype"
    var fadeInAllEvents = true

    WORKHOUR_EVENT_SOURCE = {
        url: URLS['get_workhours'],
        color: '#36C',   // an option!
        textColor: 'white', // an option!
        className: 'calendar_workhour_event',
        ignoreTimezone: true,
        type: 'workhour'
    }
    WORKHOUR_PREVIEW_EVENT_SOURCE = {
        events: [],
        color: '#445',   // an option!
        textColor: 'white', // an option!
        className: 'calendar_workhour_preview_event',
        type: 'workhour_preview'
    }

    APPOINTMENT_EVENT_SOURCE = {
        url: URLS['get_appointments'],
        color: '#72A493',   // an option!
        textColor: 'white', // an option!
        className: 'calendar_appointment_event',
        type: 'appointment',
        ignoreTimezone: true
    }
    
    EXTERNAL_APPOINTMENT_EVENT_SOURCE = {
        url: URLS['get_external_appointments'],
        color: '#92C4B3',   // an option!
        textColor: 'white', // an option!
        className: 'calendar_appointment_event',
        type: 'appointment',
        ignoreTimezone: true
    }

    APPOINTMENT_PREVIEW_EVENT_SOURCE = {
        events: [],
        color: '#445',   // an option!
        textColor: 'white', // an option!
        className: 'calendar_appointment_preview_event',
        type: 'appointment_preview'
    }
    TERRA_CALENDAR_STYLE  = { // Last part is the name of the style
        width: 320,
        background: '#FFF',
        color: 'black',
        border: false,
        title: {
            "text-align":"center"
        },
        name: 'dark' // Inherit the rest of the attributes from the preset dark style
    }          

    $.fn.qtip.styles.TERRA_CALENDAR_STYLE = TERRA_CALENDAR_STYLE

    var msgD = $("body").msgD()

    var selectedDates = {}
    var selectedTimes = []
    var removedEvents = []

    var schedule_calendar = $("#schedule-calendar")
    var calendar_preview = $(".calendar_preview")
    var schedule_table = $(".schedule_table")
    var clear_time = schedule_table.find('.clear_time')
    var workhours_cancel = $('.workhours_form .cancel_button')
    var workhours_submit = $('.workhours_form .submit_button')
    var message_dialog = $(".message_dialog_content")
    var appointments_cancel = $('.appointments_form .cancel_button')
    var appointments_submit = $('.appointments_form .submit_button')
    var date_cell_map = {}
    var date_event_map = {}

    var appointments_cache = {}
    var date_appointment_map = {}

    function manage_url_hashes(){
        var hash = window.location.hash

        if(hash == MANAGE_HASH_FRAGMENT ||
            hash == MANAGE_APPOINTMENT_HASH_FRAGMENT ||
            hash == MANAGE_WORKHOUR_HASH_FRAGMENT){
            showManageDialog()
            var tab = $(".tab[data-href="+hash+"]")
            if(tab){
                var header = tab.data("tab_header")
                if(header){
                    header.click()
                }
            }
        }else if(hash == MANAGE_PATIENT_HASH_FRAGMENT){
            showManagePatientDialog()
        }else if(hash == MANAGE_ATYPE_HASH_FRAGMENT){
            showManageAtypeDialog()
        }else if(hash == MANAGE_APPOINTMENTS_PATIENT_HASH_FRAGMENT){
            showManageDialog()
            var tab = $(".tab[data-href="+MANAGE_APPOINTMENT_HASH_FRAGMENT+"]")
            if(tab){
                var header = tab.data("tab_header")
                if(header){
                    header.click()
                }
            }

            showManagePatientDialog()
        }else if(hash == MANAGE_APPOINTMENTS_ATYPE_HASH_FRAGMENT){
            showManageDialog()
            var tab = $(".tab[data-href="+MANAGE_APPOINTMENT_HASH_FRAGMENT+"]")
            if(tab){
                var header = tab.data("tab_header")
                if(header){
                    header.click()
                }
            }
            showManageAtypeDialog()
        }
    }

    var msgD = $("body").msgD()
    function setMessage(msg, classes){
        msgD.msgD("set_message", {
            message: msg,
            classes: classes
        }) 
    }
    function hideMessage(){
        msgD.msgD("hide")
    }
    function to12(time) {
        // Check correct time format and split into components
        time = time.toString().match(/^([01]\d|2[0-3]|\d)(:)([0-5]\d)(:[0-5]\d)?$/) || [time];
        if (time.length > 1) { // If time format correct
            time = time.slice (1);  // Remove full string match value
            time[5] = +time[0] < 12 ? 'AM' : 'PM'; // Set AM/PM
            time[0] = ("0"+String(+time[0] % 12 || 12)).slice(-2); // Adjust hours
        }
        return time.join (''); // return adjusted time or original string
    }
    function to24(time) {
        // Check correct time format and split into components
        time = String(time).toLowerCase().match(/^(0?\d|1[0-2])(:)([0-5]\d|\d) ?(am|pm)/) || [time]
        if (time.length > 1) { // If time format correct
            time = time.slice(1);  // Remove full string match value
            time[0] = (parseInt(time[0])%12 + (time[3]=="am"?0:12))
            time[0] = ("0"+time[0]).slice(-2)
            time[2] = ("0"+time[2]).slice(-2)
            time = time.slice(0,3)
        }
        return time.join (''); // return adjusted time or original string
    }
    function djangofyDate(date){
        return (date.getMonth()+1) + "/" + (date.getDate()) + "/" + date.getFullYear()
    } 
    function djangofyTime(time){
        return to12(time)
    }
    function timeRangesOverlap(tr1, tr2){
        // Ranges overlap if neither comes before or after the other
        // !(tr1.end < tr2.start || tr2.end < tr1.start)
        return tr1.start < tr2.end && tr2.start < tr1.end 
    }
    function hasSelectedTime(){
        return $("."+SELECTED_TIME_CLASS).length || clear_time.hasClass('selected')
    }
    
    function hasSelectedDate(){
        for(var key in selectedDates){
            return true
        }
        return false
    }
    function getSelectedDates(){
        var res = []
        for(var key in selectedDates){
            var date = new Date(selectedDates[key])
            res.push(date)
        }
        return res
    }
    function _getSelectedTimeRanges(){
        var selected = []

        // Collect
        $("."+SELECTED_TIME_CLASS).each(function(){
            selected.push($(this).data("time"))
        })

        // Sort
        selected.sort(function(i,j){
            return i - j
        })
        return selected
    }
    function normalizeWorkhoursAndUI(){
        var res = getSelectedTimeRanges()
        var new_res = []
        var removed = []
        for(var ind in res){
            range = res[ind]
            if(range.start != range.end){
                new_res.push(range)
            }else{
                removed.push(range)
                $("."+SELECTED_TIME_CLASS+"[data-time="+range.start+"]").removeClass('ui-selected').removeClass(SELECTED_TIME_CLASS)
            }
        }
        return [new_res, removed]
    }

    function getSelectedTimeRanges(){
        // Following code is not optimized
        var selected = _getSelectedTimeRanges()

        // Reduce
        var res = []
        var range_start = null;
        var range_end = null;
        for(var i = 0; i < selected.length; i++){ 
            var curr = selected[i]
            if(range_start == null) {
                range_start = curr
                range_end = curr
            }else{
                if(range_end+1 == curr){
                    range_end = curr
                }else{
                    res.push({"start":range_start, "end":range_end})
                    range_start = curr
                    range_end = curr
                }
            }
        }
        if(range_start != null){
            res.push({"start":range_start, "end":range_end})
        }
        
        return res
    }

    function cancel_appointments_form(){
        $(".appointments_form")[0].reset()
        updateUI()
    }
    function cancel_times(){
        schedule_table.find('.time').removeClass('ui-selected').removeClass(SELECTED_TIME_CLASS)
        clear_time.removeClass('selected')
        updateUI()
    }

    function cancel_dates(){
        calendar_preview.find('.fc-day').removeClass('ui-selected').removeClass(SELECTED_DATE_CLASS)
        selectedDates = {}
        updateUI()
    }

    function tabify(){
        $(".tabs_wrapper").each(function(){
            var tab_wrapper = $(this)
            var tab_headers = $("<div></div>").addClass("tab_headers")
            var tab_header_items = tab_wrapper.find(".tab_header")
            tab_header_items.each(function(){
                var tab_header = $(this)
                var parent = tab_header.parent()
                var href = parent.data("href")
                
                if(parent.hasClass("active")){
                    tab_header.addClass("active")
                }

                parent.data("tab_header", tab_header)
                tab_header.data("tab_content", parent)
                tab_header.data("href", href)

                tab_wrapper.prepend(tab_headers)
                tab_headers.append(tab_header)
                tab_header.click(function(evt){
                    var old_tab = $(evt.currentTarget).hasClass('active')
                    if(!old_tab){
                        $(".tab").removeClass("active")
                        $(".tab_header").removeClass("active")
                        $(this).addClass("active")
                        $(this).data("tab_content").addClass("active")
                        updateUI()
                    }
                    window.location.hash = href
                })
            })
            
        })
    }
    function isInternalOrigin(){
        return $(".appointments_form [name=origin]:checked").val() == CHOICE_ORIGIN_INTERNAL
    }
    function validAppointmentsForm(){
        var time_start = $("#id_time_start").val()
        var time_end = $("#id_time_end").val()
        var valid = 0 < time_start.length &&
                    0 < time_end.length
                    //0 < $("#id_patient").val().length &&
                    //0 < $("#id_type").val().length &&
        if(isInternalOrigin()){
            valid = valid &&
                    0 < $("#id_in_patient").val().length &&
                    0 < $("#id_is_paid").val().length &&
                    0 < $("#id_is_completed").val().length
        }
        if(time_start && time_end &&  to24(time_end) <= to24(time_start)){
            $(".time_error").html("Starting time must come before the ending time.")
            valid = false
        }else{
            $(".time_error").html("")
        }
        return valid
    }
    function hasConflict(){
        var events = getAppointmentPreviewEvents()
        for(var i in events){
            var event = events[i]
            if(event.conflicts && event.conflicts.length){
                return true
            }
        }
        return false
    }

    function getWorkhourPreviewEvents(){
        var res = []
        var dates = getSelectedDates()
        var hour_ranges =  getSelectedTimeRanges()
        if(hour_ranges){
            for(var i in dates){
                var date = dates[i]
                for(var j in hour_ranges){
                    var hour_range = hour_ranges[j]
                    var time_start = to12(hour_range.start+":00")
                    var time_end = to12((hour_range.end)%24+":00")
                    res.push({
                        "title": (time_start+" - "+time_end).toLowerCase(),
                        "start": date,
                        "time_start": time_start,
                        "time_end":time_end,
                        "type": WORKHOUR_PREVIEW_EVENT_SOURCE["type"],
                        "data": [
                            ["date", date.getDate()+" "+MONTH_NAME_LIST[date.getMonth()]+" "+date.getFullYear()],
                            ["time_start", time_start],
                            ["time_end", time_end],
                        ]
                    })
                }
            }
        }
        return res
    }
    function getAppointmentPreviewEvents(){
        res = []
        if(validAppointmentsForm()){

            var dates = getSelectedDates()
            var data = getAppointmentsFormData()
            for(var i in dates){
                var date = dates[i]

                var other_events = date_appointment_map[djangofyDate(date)]
                var conflicts = []
                for(var i in other_events){
                    other_event = other_events[i]
                    var conflict = timeRangesOverlap(
                        {"start":to24(data.time_start), "end":to24(data.time_end)},
                        {"start":to24(other_event.time_start), "end":to24(other_event.time_end)})

                    if(conflict){
                        conflicts.push(other_event)
                    }
                }
                res.push({
                    "title": (data.time_start+" - "+data.time_end).toLowerCase(),
                    "start": date,
                    "time_start":data.time_start,
                    "time_end":data.time_end,
                    "type": APPOINTMENT_PREVIEW_EVENT_SOURCE["type"],
                    "conflicts": conflicts,
                    "data": [
                        ["date", date.getDate()+" "+MONTH_NAME_LIST[date.getMonth()]+" "+date.getFullYear()],
                        ["time_start", data.time_start],
                        ["time_end", data.time_end],
                    ]
                })
            }
        }
        return res
    }
    function nonEmptyAppointmentsForm(){
        var non_empty = 0 < $("#id_time_start").val().length ||
                    0 < $("#id_time_end").val().length ||
                    0 < $("#id_patient").val().length ||
                    0 < $("#id_type").val().length ||
                    0 < $("#id_description").val().length ||
                    $("#id_is_paid").attr("checked") == "checked" ||
                    $("#id_is_completed").attr("checked") == "checked"
        return non_empty
    }
    function getAppointmentsFormData(){
        var data  = null
        if(isInternalOrigin()){
            data = {
                "patient": $("#id_patient").val(),
                "type": $("#id_type").val(),
                "in_patient": $("#id_in_patient").val(),
                "price": $("#id_price").val().match(/^\$(\d+.\d+)/)[1],
                "is_paid": $("#id_is_paid").attr("checked") == "checked"
            }
        }else{
            data = {
                "description": $("#id_description").val()
            }
        }
        data["time_start"] =  $("#id_time_start").val()
        data["time_end"] =  $("#id_time_end").val()
        data["is_completed"] =  $("#id_is_completed").attr("checked") == "checked"
        return data 
    }
    function appointmentsTabActive(){
        return $(".appointments_form").hasClass("active")
    }
    function hashEvent(data){
        return data.type+data.id
    }
    function priceOverridable(){
        return $(".override_cell input").attr("checked") == "checked"
    }
    function updateUI(){
        // TODO: Refactor out text

        workhours_submit.attr('disabled', 'disabled')
        workhours_cancel.attr('disabled', 'disabled')
        appointments_submit.attr('disabled', 'disabled')
        appointments_cancel.attr('disabled', 'disabled')
        hideMessage()
        if(appointmentsTabActive()){
            var origin = getAppointmentOrigin()
            if(isInternalOrigin()){
                $(".appointments_form .internal_form_row").show()
                $(".appointments_form .external_form_row").hide()
                $(".appointments_form .appointment_end_time_row input").attr("disabled", "disabled")
                var time_end = $("input[name=time_end]")
                var time_start_val = $("input[name=time_start]").val()
                var type = $("select[name=type] option:selected")
                var type_duration = type.data("duration")
                var type_val = type.attr("value")
                if(time_start_val){
                    if(type_val){
                        var time24 = to24(time_start_val)
                        var time = time24.split(":")
                        var timeH = parseInt(time[0])
                        var timeM = parseInt(time[1])+parseInt(type_duration)
                        var totalM = timeM+timeH*60
                        var newH = ("0"+parseInt(totalM/60)%(24)).slice(-2)
                        var newM = ("0"+(totalM%60)).slice(-2)
                        var new_time = newH+":"+newM
                        time_end.val(to12(new_time).toLowerCase())
                    }else{
                        time_end.val("")
                    }
                }else{
                    time_end.val("")
                }
                var priceInput = $("#id_price")
                var prevStat = priceInput.attr('disabled')
                if(prevStat == null){
                    priceInput.data('price', priceInput.val())
                }
                if(priceOverridable()){
                    priceInput.attr('disabled', null)
                    var prevPrice = priceInput.data('price')
                    if(prevPrice){
                        priceInput.val(prevPrice)
                    }
                }else{
                    priceInput.attr('disabled', "disabled")
                    var type_price = type.data("price")   
                    priceInput.val(type_price)
                }
            }else{
                $(".appointments_form .internal_form_row").hide()
                $(".appointments_form .external_form_row").show()
                $(".appointments_form .appointment_end_time_row input").attr("disabled", null)
            }
            if(hasSelectedDate()){
                appointments_cancel.attr('disabled', null)
                if(validAppointmentsForm() && !hasConflict()){
                    appointments_submit.attr('disabled', null)
                }
            }else if(nonEmptyAppointmentsForm()){
                appointments_cancel.attr('disabled', null)
            }
        }else{
            if(hasSelectedDate()){
                if(hasSelectedTime()){
                    workhours_submit.attr('disabled', null)
                }
                workhours_cancel.attr('disabled', null)
            }else if(hasSelectedTime()){
                workhours_cancel.attr('disabled', null)
            }
        }

        updatePreview()
    }
    $('.time_input').timepickr({
        format12: "{h:02.d}:{m:02.d}{z}",
        convention: 12,
        rangeMin: $.range(0, 60,5),
        trigger: 'click'
    });
    tabify()

    clear_time.click(function(){
        clear_time.addClass('selected')   
        updateUI()
    })
    schedule_table.selectable({
        filter: ".time",
        selected: function( event, ui ) {
            $(ui.selected).addClass(SELECTED_TIME_CLASS)
        },
        unselected: function(event, ui){ 
            $(ui.unselected).removeClass(SELECTED_TIME_CLASS)
        },
        selecting: function( event, ui ) {
            $(ui.selecting).addClass(SELECTED_TIME_CLASS)
        },
        unselecting: function( event, ui ) {
            $(ui.unselecting).removeClass(SELECTED_TIME_CLASS)
        },
        stop: function(){
            var normalized_results = normalizeWorkhoursAndUI()
            var removed = normalized_results[1]
            updateUI()
            if(removed.length){
                setMessage("Select at least two contiguous time slots to mark the start and end of a time range","error")
            }
        },
        start: function(){
            clear_time.removeClass('selected')
        }
    }).on('mousedown', '*', function(e){ 
        //  Hack to fix jquery 1.7's change of way of setting metaKey.
        if (e.ctrlKey && !$(e.target).hasClass("clear_time")){
            e.metaKey = e.ctrlKey;
        }
    })
    appointments_cancel.click(function(){
        cancel_appointments_form()
        cancel_dates()
    })
    workhours_cancel.click(function(){
        cancel_times()
        cancel_dates()
    });
    previously_selected = {}
    calendar_preview.fullCalendar({
        width: 900,
        contentHeight:472,
        titleFormat : "MMMM yyyy",
        eventSources: [
            APPOINTMENT_EVENT_SOURCE,
            EXTERNAL_APPOINTMENT_EVENT_SOURCE,
            WORKHOUR_EVENT_SOURCE
        ],
        timeFormat: '',
        defaultView: 'basicWeek',
        unselectAuto:false,
        ignoreTimezone:true,

        header: {
            left: 'title',
            center: 'month,basicWeek,basicDay',
            right: 'prev next'
        },
        eventDataTransform: function(eventData){
            if(typeof(eventData["start"]) == "number"){ //timestamp
                eventData["start"] += new Date().getTimezoneOffset()*60//convert to seconds
            }
            var timestamp = eventData["start"] *1000 //convert to milliseconds
            var date = djangofyDate(new Date(timestamp))

            if(eventData.type == "appointment"){
                var key = hashEvent(eventData)
                if(!appointments_cache[key]){
                    appointments_cache[key] = true
                    if(!date_appointment_map[date]){
                        date_appointment_map[date] = []
                    }
                    date_appointment_map[date].push(eventData)
                }
            }
            return eventData
        },
        dayRender: function( date, cell ) { 
            if(selectedDates[date.valueOf()] != undefined){
                cell.addClass(SELECTED_DATE_CLASS)
                cell.selected = true
                $(cell).addClass("ui-selected")
            }
            date_cell_map[djangofyDate(date)] = cell
        },
        eventRender: function(event, element) {
            if($(date_cell_map[djangofyDate(event.start)]).hasClass(SELECTED_DATE_CLASS) &&
                hasSelectedTime() && !appointmentsTabActive()){
                $(element).addClass(SELECTED_DATE_EVENT_CLASS)
            }
            if(event.type == 'appointment_preview'){
                if(event.conflicts && event.conflicts.length){
                    $(element).addClass(APPOINTMENT_CONFLICT_CLASS)
                }
            }

            if(event.type == "workhour_preview" || event.type == "appointment_preview"){
                $(element).css({opacity:0})  
            }else if(event.type == "workhour"){
                if(previously_selected[djangofyDate(event.start)] != undefined ){
                    $(element).css({opacity:0})  
                }
            }
            if(fadeInAllEvents){
                $(element).css({opacity:0})  
            }
            var viewName = calendar_preview.fullCalendar( 'getView' ).name
            var new_title = (event.time_start+" - "+event.time_end).toLowerCase()
            if(viewName == "basicDay"){
                new_title = humanize(event.type)+": "+event.title
                for(var i in event.data){
                    var data = event.data[i]
                    var key = data[0]
                    var val = data[1]
                    if(key == "patient" && val){
                        new_title += " with " + val
                    }
                }
            }
            element.find(".fc-event-title").html(new_title)
            addQtip(event, element, calendar_preview)
        },
        eventAfterAllRender: function(view){
            calendar_preview.find(".fc-event").animate({opacity:1.0},400)
            fadeInAllEvents = false
        },
        viewRender: function(view, element){
            // Reattach selectable events
            $(".calendar_preview .fc-content tbody").selectable({
                filter: ".fc-day",
                start: function(){
                    previously_selected = {}
                },
                selected: function( event, ui ) {
                    $(ui.selected).addClass(SELECTED_DATE_CLASS)
                    var date = new Date($.fullCalendar.parseISO8601($(ui.selected).data("date")))
                    selectedDates[date.valueOf()] = date//dateObj
                    delete previously_selected[date.valueOf()]
                },
                selecting: function( event, ui ) {
                    $(ui.selecting).addClass(SELECTED_DATE_CLASS)
                },
                unselecting: function( event, ui ) {
                    $(ui.unselecting).removeClass(SELECTED_DATE_CLASS)
                    var date = new Date($.fullCalendar.parseISO8601($(ui.unselecting).data("date")))
                    previously_selected[date.valueOf()] = selectedDates[date.valueOf()]
                    delete selectedDates[date.valueOf()]
                },
                stop: function(){
                    updateUI()
                }
            }).on('mousedown', '*', function(e){ 
                //  Hack to fix jquery 1.7's change of way of setting metaKey.
                if (e.ctrlKey){
                    e.metaKey = e.ctrlKey;
                }
            });
            updatePreview()
            $(".calendar_preview .fc-header h2").append(
                        "<span style='float:right' class='help' "+
                              "title='Click and drag to select multiple days. Hold down the CTRL button while clicking on a day to add it to the current selection.'>?</span>"
            )    

            hideMessage()   
        }
    });
    function toTitleCase(str){
        return str.replace(/\w\S*/g, function(txt){
                    return txt.charAt(0).toUpperCase() + 
                           txt.substr(1).toLowerCase()
               })
    }
    function humanize(str){
        return toTitleCase(str.replace("_"," ").replace(/([a-z])([A-Z])/g, '$1 $2'))
    }
    function createQtipContent(event){
        // TODO: Use a templating engine
        var date = event.start;
        var title = humanize(event.type.replace("_preview",""))
        var lines = []
        var origin = null
        for(var i in event.data){
            var data = event.data[i]
            var key = data[0]
            var value = data[1]
            lines.push( "<div class='detail cf'>"+
                            "<span class='detail_label'>"+humanize(key)+":</span> "+
                            toTitleCase(String(value))+
                        "</div>")            
            if(key == "origin"){
                origin = value
            }
        }
        if(event.pk){
            var delete_url = (URLS[event.type=="workhour"? "delete_workhour":
                                    (origin=="internal"?
                                            "delete_appointment":
                                            "delete_external_appointment")]).replace(URLS_PK_PLACE_HOLDER, event.pk)

            var delete_link =   "<div class='detail cf'>"+
                                    "<a class='delete_link' href='"+delete_url+"''>Delete</a>"+
                                "</div>" 
            lines.push(delete_link)
        }
        if(event.type == APPOINTMENT_PREVIEW_EVENT_SOURCE.type){
            if(event.conflicts && event.conflicts.length){
                var conflicts = ""
                for(var i in event.conflicts){
                    var other_event = event.conflicts[i]
                    conflicts += "<li>"+humanize(other_event.type)+" @ "+other_event.title+"</li>"
                }
                var conflicts_text =    "<div class='detail cf'>"+
                                            "<span class='detail_label'>Conflicts:</span><ul class='conflict_list'>"+
                                            conflicts+
                                        "</ul></div>" 
                lines.push(conflicts_text)
            }
        }
        var content = lines.join("")
        return {
            title: {
                text: title
            },
            text: content
        }
    }
    function updatePreview(){
        // Updates the calendar with preview events

        $('.calendar_preview').fullCalendar('removeEventSource', WORKHOUR_PREVIEW_EVENT_SOURCE )
        $('.calendar_preview').fullCalendar('removeEventSource', APPOINTMENT_PREVIEW_EVENT_SOURCE )
        WORKHOUR_PREVIEW_EVENT_SOURCE.events = []
        APPOINTMENT_PREVIEW_EVENT_SOURCE.events = []
        if(!appointmentsTabActive()){ //Code below somewhat repeats for performance
            WORKHOUR_PREVIEW_EVENT_SOURCE.events = getWorkhourPreviewEvents()
            $('.calendar_preview').fullCalendar('addEventSource', WORKHOUR_PREVIEW_EVENT_SOURCE )
        }else{
            APPOINTMENT_PREVIEW_EVENT_SOURCE.events = getAppointmentPreviewEvents()
            $('.calendar_preview').fullCalendar('addEventSource', APPOINTMENT_PREVIEW_EVENT_SOURCE )
        }
        //$('.calendar_preview').fullCalendar('rerenderEvents')
    }
    function updateWorkHourFormset(jObject){
        var dates = getSelectedDates()
        var time_ranges = getSelectedTimeRanges()
        var formset = jObject.find(".workhour_formset")
        var formset_prefix = formset.data("prefix")
        formset.find("input[name="+formset_prefix+"-TOTAL_FORMS]").val(dates.length)
        formset.find('.formset_input').remove()
        for(var i in dates){
            var date = dates[i]
            for(var j in time_ranges){
                var time_range = time_ranges[j]
                var index = i*time_ranges.length+j
                var date_input = $("<input type='hidden' class='formset_input' name='"+formset_prefix+'-'+j+'-'+DATE_FORM_NAME+"' value='"+djangofyDate(date)+"'/>")
                var start_input = $("<input type='hidden' class='formset_input' name='"+formset_prefix+'-'+j+'-'+START_FORM_NAME+"' value='"+djangofyTime(time_range.start+":00")+"'/>")
                var end_input = $("<input type='hidden' class='formset_input' name='"+formset_prefix+'-'+j+'-'+END_FORM_NAME+"' value='"+djangofyTime(time_range.end+":00")+"'/>")
                formset.append(date_input)
                formset.append(start_input)
                formset.append(end_input)
            }
        }
    }
    function getAppointmentOrigin(){
        return $('input[name=origin]:checked').val()
    }
    $(".workhours_form").submit(function(){
        if(hasSelectedTime() && hasSelectedDate()){
            var self = $(this)
            var action = self.attr('action')
            var dates = getSelectedDates()
            var workhours = getSelectedTimeRanges()
            for(var i in dates){
                dates[i] = djangofyDate(dates[i])
            }
            for(var i in workhours){
                workhours[i].start = djangofyTime(workhours[i].start+":00")
                workhours[i].end = djangofyTime((workhours[i].end)%24+":00")
            }
            var data = {
                "dates": dates,
                "workhours": workhours
            }
            self.find("button, input").attr("disabled", "disabled")
            calendar_preview.find(".fc-event").animate({opacity:0.0},400)|
            setMessage("Processing...")
            $.post(action,{'payload':JSON.stringify(data)},function(res){
                if(res.success){
                    cancel_times()
                    cancel_dates()
                    setMessage("Successfully set workhours!","success") 
                    fadeInAllEvents = true
                    calendar_preview.fullCalendar("refetchEvents")
                }else{
                    var error_msg = "Unable to set workhours!"
                    if(res.errors){
                        error_msg += " "+res.errors.__all__
                    }

                    calendar_preview.find(".fc-event").animate({opacity:1.0},400)
                    self.find("button, input").attr("disabled", null)
                    setMessage(error_msg, "error") 
                }
            }).error(function(res){
                var error_msg = "Unable to set workhours!"
                if(res.errors){
                    error_msg += " "+res.errors.__all__
                }
                self.find("button, input").attr("disabled", "disabled")
                calendar_preview.find(".fc-event").animate({opacity:1.0},400)
                setMessage(error_msg,"error") 
            })
        }
        return false
    })


    $(".appointments_form").submit(function(){
        if(validAppointmentsForm() && hasSelectedDate() && !hasConflict()){
            var self = $(this)
            var action = self.attr('action')
            var dates = getSelectedDates()
            var appointment = getAppointmentsFormData()
            for(var i in dates){
                dates[i] = djangofyDate(dates[i])
            }
            var data = 
            data = {'payload':JSON.stringify({
                                    "dates": dates,
                                    "appointment": appointment
                                }),
                    'origin': getAppointmentOrigin()}

            calendar_preview.find(".fc-event").animate({opacity:0.0},400)|
            setMessage("Processing...")
            $.post(action,
                   data,
                   function(res){
                if(res.success){
                    //cancel_appointments_form()
                    cancel_dates()
                    setMessage("Successfully created appointment!","success") 

                    appointments_cache = {}
                    date_appointment_map = {}
                    fadeInAllEvents = true
                    calendar_preview.fullCalendar("refetchEvents")
                }else{
                    var error_msg = "Unable to create appointment!"
                    if(res.errors){
                        error_msg += " "+res.errors.__all__
                    }
                    calendar_preview.find(".fc-event").animate({opacity:1.0},400)|
                    setMessage(error_msg,"error") 
                }
            }).error(function(res){
                var error_msg = "Unable to create appointment!"
                if(res.errors){
                    error_msg += " "+res.errors.__all__
                }
                calendar_preview.find(".fc-event").animate({opacity:1.0},400)|
                setMessage(error_msg,"error") 
            })
        }
        return false
    }).change(function(){
        updateUI()
    })
    $(".qtip .delete_link").live("click",function(evt){
        var self = $(this)
        var href = self.attr("href")
        setMessage("Processing...")
        cancel_dates()
        $.post(href,{},function(res){
            self.html("Delete")
            if(res.success){
                self.parent().parent().parent().parent().parent().fadeOut(function(){
                    $(this).remove()
                })
                if(manageScheduleVisible()){
                    calendar_preview.find(".fc-event").animate({opacity:0.0}).promise().done(function(){
                        fadeInAllEvents = true
                        date_appointment_map = {}
                        calendar_preview.fullCalendar("refetchEvents")
                    })
                }else{

                    schedule_calendar.find(".fc-event").animate({opacity:0.0}).promise().done(function(){
                        schedule_calendar.fullCalendar("refetchEvents")
                    })
                }
                setMessage("Successfully deleted event!","success") 
            }else{
                if(manageScheduleVisible()){
                    setMessage("Unable to delete event!","error") 
                }
            }
        }).error(function(res){
            setMessage("Unable to delete event!","error") 
        })
        return false
    })

    function init_schedule_calendar(){
        schedule_calendar.fullCalendar({
            width: 900,
            contentHeight: 470,
            defaultView: 'basicWeek',
            timeFormat: '',
            ignoreTimezone:true,
            titleFormat : "MMMM yyyy",
            header: {
                left: 'title',
                center: 'month,basicWeek,basicDay',
                right: 'prev next'
            },
            eventSources: [
                APPOINTMENT_EVENT_SOURCE,
                EXTERNAL_APPOINTMENT_EVENT_SOURCE,
                WORKHOUR_EVENT_SOURCE
            ],

            eventDataTransform: function(eventData){
                if(typeof(eventData["start"]) == "number"){ //timestamp
                    eventData["start"] += new Date().getTimezoneOffset()*60//convert to seconds
                }
                var timestamp = eventData["start"] *1000 //convert to milliseconds

                return eventData
            },
            eventRender:function(event, element) { 
                addQtip(event, element, schedule_calendar)
                element.css("opacity", 0.0)
            },
            eventAfterAllRender: function(view){
                schedule_calendar.find(".fc-event").animate({opacity:1.0},400)
            },
        });
    }
    function addQtip(event, element, calendar){
        var date = new Date(event.start)
        var current_date = calendar.fullCalendar('getDate')
        var firstDate = new Date(current_date.getFullYear(), current_date.getMonth(), 1)
        var lastDateOfSecondWeek = new Date(current_date.getFullYear(), current_date.getMonth(), 14-firstDate.getDay())
        var viewName = calendar.fullCalendar( 'getView' ).name
        var position = {
             'target': 'bottomMiddle',
             'tooltip': 'topMiddle'   
        }
        if(viewName=="month" && lastDateOfSecondWeek < date){
            position = {
                'target': 'topMiddle',
                'tooltip': 'bottomMiddle'          
            }
        }

        var tip = position['tooltip']
        var titleColor = event.source.color;

        $(element).qtip({
            content: createQtipContent(event),
            hide: 'mouseout',
            style: {
                name:'TERRA_CALENDAR_STYLE',
                title:{
                    "background-color": titleColor
                },
            },
            position: {
                'corner':position
            },
            show:{
                delay: 0,
                when: {
                    event: "click"
                },
                effect: {   
                    type: "slide",
                    length: 300
                }
            },
            hide:{
                fixed: true,
                delay: 500,
                when: {
                    event: "mouseout"
                },
                effect: {   
                    type: "slide",
                    length: 300
                }
            },
            api: {
                beforeShow: function(){
                    hideMessage()
                }
            }
        })
    }
    function hideManageDialog(){
        hideMessage()
        schedule_calendar.fullCalendar("refetchEvents")
        $(".schedule_dialog_content").animate({top:"-100%"},600)
        $(".schedule_dialog").animate({opacity:0.0}, 600, 'linear', function(){
            $(".schedule_dialog").css({visibility: "hidden"})
        })
        window.location.hash =""
    }
    function hideManagePatientDialog(){

        hideMessage()
        $(".patients_dialog_content").animate({top:"-100%"},600)
        $(".patients_dialog").animate({opacity:0.0}, 600, 'linear', function(){
            $(".patients_dialog").css({visibility: "hidden"})
        })
        window.location.hash = manageScheduleVisible()?MANAGE_APPOINTMENT_HASH_FRAGMENT:""
    }
    function hideManageAtypeDialog(){

        hideMessage()
        $(".atype_dialog .model_dialog_content").animate({top:"-100%"},600)
        $(".atype_dialog").animate({opacity:0.0}, 600, 'linear', function(){
            $(".atype_dialog").css({visibility: "hidden"})
        })
        window.location.hash = manageScheduleVisible()?MANAGE_APPOINTMENT_HASH_FRAGMENT:""
    }
    function showManageDialog(){

        hideMessage()
        calendar_preview.fullCalendar("refetchEvents")
        $(".schedule_dialog").css({visibility: "visible", opacity:0})
        $(".schedule_dialog").animate({opacity:1.0}, 400, 'linear')
        $(".schedule_dialog_content").animate({top:0},600)
        updateUI()
        window.location.hash = appointmentsTabActive()?MANAGE_APPOINTMENT_HASH_FRAGMENT:MANAGE_HASH_FRAGMENT
    }
    function showManagePatientDialog(){
        hideMessage()
        $(".patients_dialog").css({visibility: "visible", opacity:0})
        $(".patients_dialog").animate({opacity:1.0}, 400, 'linear')
        $(".patients_dialog_content").animate({top:0},600)
        window.location.hash = manageScheduleVisible()?MANAGE_APPOINTMENTS_PATIENT_HASH_FRAGMENT:MANAGE_PATIENT_HASH_FRAGMENT
    }
    function showManageAtypeDialog(){
        hideMessage()
        $(".atype_dialog").css({visibility: "visible", opacity:0})
        $(".atype_dialog").animate({opacity:1.0}, 400, 'linear')
        $(".atype_dialog .model_dialog_content").animate({top:0},600)
        window.location.hash = manageScheduleVisible()?MANAGE_APPOINTMENTS_ATYPE_HASH_FRAGMENT:MANAGE_ATYPE_HASH_FRAGMENT
    }
    function manageScheduleVisible(){
        return $(".schedule_dialog").css("visibility") == "visible"
    }
    function manageAtypesVisible(){
        return $(".atype_dialog").css("visibility") == "visible"
    }

    function managePatientsVisible(){
        return $(".patients_dialog").css("visibility") == "visible"
    }

    $(".manage_schedule_link").click(function(){
        showManageDialog()
        return false
    })
    $(".manage_patients_link").click(function(){
        showManagePatientDialog()
        return false
    })
    $(".manage_atypes_link").click(function(){
        showManageAtypeDialog()
        return false
    })
    $(".schedule_dialog").click(function(evt){
        if(evt.target == this){
            hideManageDialog()
        }
    })
    $(".patients_dialog").click(function(evt){
        if(evt.target == this){
            hideManagePatientDialog()
        }
    })
    $(".atype_dialog").click(function(evt){
        if(evt.target == this){
            hideManageAtypeDialog()
        }
    })
    $(document).keydown(function(evt){
        if(evt.which == "27"){ //esc
            if(managePatientsVisible()){
                hideManagePatientDialog()
            }else if(manageAtypesVisible()){
                hideManageAtypeDialog()
            }else if(manageScheduleVisible()){
                hideManageDialog()   
            }
        }
    })
    setTimeout(init_schedule_calendar,500)
    $("input[name=price]").autoNumeric('init',{vMax:10000, default:0,aSign:"$"})
    manage_url_hashes()
    $(".patient_form").submit(function(){
        var self = $(this)
        var pk = self.data("pk")
        return false
    })
});