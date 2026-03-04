$(function() {
    $("#schedule-list").remove();
    function delete_event_callback(self){
        $("#schedule-calendar").fullCalendar( 'refetchEvents' )
        $(".delete_dialog").attr("phase", "complete")
        $(".delete_dialog").dialog("option",{
            buttons: {
                "Okay": function() {
                    $(".delete_dialog").dialog( "destroy" );
                }
            }
        })
    }
});