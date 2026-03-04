$(document).ready(function() {
    $('#nav-appointment').addClass('current');
    $('#id_patient').addClass('chzn-select');
    $('.chzn-select').chosen();
    $('#id_patient_chzn').hide();
    $('.date-picker').datepicker({
        dateFormat: "MM d, yy",
        defaultDate: "0m 0d"
    });
});
