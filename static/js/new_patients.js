$.fn.serializeObject = function(){
    var obj = {};
    
    $.each( this.serializeArray(), function(i,o){
      var n = o.name,
        v = o.value;
        
        obj[n] = obj[n] === undefined ? v
          : $.isArray( obj[n] ) ? obj[n].concat( v )
          : [ obj[n], v ];
    });
    
    return obj;
};

function show_errors(form_errors, prefix){
    $('.error-label').removeClass('error-label');
    $('.error-star').remove();
    setTimeout(function(){
        for (formElement in form_errors) {
            var errorBox = $('<ul id="id_'+prefix+formElement+'_error" class="errorlist" style="display: none"></ul>')
            for (error in form_errors[formElement]) {
                var errorMsg = form_errors[formElement][error];
                errorBox.append('<li>'+errorMsg+'</li>');
            }
            $('label[for="id_'+prefix+formElement+'"]').after(errorBox);
            $('label[for="id_'+prefix+formElement+'"]').prepend('<span class="error-star">* </span>');
            $('label[for="id_'+prefix+formElement+'"]').addClass('error-label');
            errorBox.fadeIn();
        }
    }, 0);
}

$(window).load(function(){
    $('.designed-select select').each(function(index) {
        var width = $(this).width();
        var id = $(this).attr('id');
        var marginr = $(this).css('marginRight');
        $(this).attr('margin-right','0px');
        var margint = $(this).css('marginTop');
        $(this).attr('margin-top','0px');
        
        $(this).wrap("<div class='select-wrp' id='select-wrp-"+id+"'>");
        $('#select-wrp-'+id).prepend("<div class='select-bg' id='select-bg-"+id+"'>","<div class='select-btn' id='select-btn-"+id+"'>");
        
        $('#select-wrp-'+id).width(width+2);
        $('#select-wrp-'+id).css('marginRight',marginr);
        $('#select-wrp-'+id).css('marginTop',margint);
        $('#select-bg-'+id).width(width-10);
        $('#select-btn-'+id).width(width+2);
        
        $(this).addClass('designed'); 
        
        $(this).change(function() {
            var id = $(this).attr('id');
            var text = $(this).find(":selected").text();
            if (text == "---")
            {
                $('#select-bg-'+id).empty();
            }
            else
            {
                $('#select-bg-'+id).html(text);
            }
            
        });
        
        $(this).change();
    });
    $('div.step1-button').show();
    $('div.step2-button').show();
});

$(document).ready(function(){
    
    
    $('.designed-radio input[type=radio]').each(function(index) {
        var id = $(this).attr('id');
        var marginr = $(this).css('marginRight');
        
        $(this).wrap("<div class='radio-wrap' id='radio-wrap-"+id+"'>");
        
        $('#radio-wrap-'+id).css('marginRight',marginr);
        $(this).parent().parent().addClass('designed-radio-label');
        
        $(this).addClass('designed'); 
        
        $(this).change(function() {
            var name = $(this).attr('name');
            
            $('.designed-radio input[type=radio][name='+name+']').each(function() {
                var id = $(this).attr('id');
                if($(this).attr('checked'))
                {
                    $('#radio-wrap-'+id).addClass('radio-checked');
                }
                else
                {
                    $('#radio-wrap-'+id).removeClass('radio-checked');
                }
            });
            
        });
        
        $(this).change();
    });

    $('#nav-new-patient').addClass('current');
    
    $('.step-2').hide();
    $('.step-3').hide();
    
    $('#new-patient-continue').click(function() {
        $('.step-1').fadeOut();
        $('.errorlist').remove();
        
        var form = $('#create-account-form').serializeObject();
        
        Dajaxice.core.new_patient_continue( function(data){
            if (data.status == "success")
            {
                $('.step-2').fadeIn();
            }
            else
            {
                $('li.captcha').empty();
                $('li.captcha').html(data.captcha);
                
                show_errors(data['errors']['user_form'],data['prefixes']['user_prefix']);
                show_errors(data['errors']['patient_form'],data['prefixes']['patient_prefix']);
                show_errors(data['errors']['referral_form'],data['prefixes']['referral_prefix']);
                show_errors(data['errors']['emergency_contact_form'],data['prefixes']['emergency_contact_prefix']);
                $('.step-1').fadeIn();
            }
        },{'form':form});
    });
    
    $('#accept-policy').click(function(){
        $('.step-2').fadeOut(function(){
            $('.step-3').fadeIn();
        });
    });
    
    $('#create-account-form').submit(function(event) {
        $('.step-3').fadeOut();
        $('.errorlist').remove();
        
        var form = $('#create-account-form').serializeObject();
        
        Dajaxice.core.new_patient_submit( function(data){
            if (data.status == "success")
            {
                window.location.href="/new-patients/success";
            }
            else
            {
                show_errors(data['errors']['patient_history_form'],data['prefixes']['patient_history_prefix']);
                $('.step-3').fadeIn();
            }
        },{'form':form});
        
        event.preventDefault();
    });
    
    if($('#id_ref-referrer').val()!="Physician")
    {
        $("#id_ref-physician_name").val("");
        $("#id_ref-physician_address").val("");
        $("#id_ref-physician_phone").val("");
        $("li.physician").hide();
    }
    
    $("#id_ref-referrer").change(function() {
        if($('#id_ref-referrer').val()!="Physician")
        {
            $("#id_ref-physician_name").val("");
            $("#id_ref-physician_address").val("");
            $("#id_ref-physician_phone").val("");
            $("li.physician").fadeOut();
            $("li.physician .errorlist").remove();
        }
        else
        {
            $("li.physician").fadeIn();
        }
    });
    if($('#id_gender').val()=="M"){
        $('#id_history-med_gender_0').attr('checked',true);
    }else if($('#id_gender').val()=="F"){
        $('#id_history-med_gender_1').attr('checked',true);
    }
    if($('#id_history-med_gender_0').attr('checked')){ $(".reproductive-history").hide(); }
    $("#id_gender").change(function(){ 
        if($('#id_gender').val()=="M")
        {
            $(".reproductive-history").hide(); 
            $('#id_history-med_gender_0').attr('checked',true);
        }
        else
        {
            $('#id_history-med_gender_1').attr('checked',true);
            $(".reproductive-history").slideDown(); 
        }
    });
    
    if(!$('#id_history-psych_seen_psychiatrist_0').attr('checked'))
    {
        $("#id_history-psych_psychiatrist").parent().hide(); 
    }
    $("#id_history-psych_seen_psychiatrist_0").click(function(){ 
        $("#id_history-psych_psychiatrist").parent().slideDown()
    });
    $("#id_history-psych_seen_psychiatrist_1").click(function(){ 
        $("#id_history-psych_psychiatrist").parent().slideUp(); 
    });
    
    if(!$('#id_history-psych_was_hospitalized_0').attr('checked'))
    {
        $("#id_history-psych_hospitalized").parent().hide(); 
    }
    $("#id_history-psych_was_hospitalized_0").click(function(){ 
        $("#id_history-psych_hospitalized").parent().slideDown()
    });
    $("#id_history-psych_was_hospitalized_1").click(function(){ 
        $("#id_history-psych_hospitalized").parent().slideUp(); 
    });
    if(!$('#id_history-psych_had_services_0').attr('checked'))
    {
        $("#id_history-psych_services").parent().hide(); 
    }
    $("#id_history-psych_had_services_0").click(function(){ 
        $("#id_history-psych_services").parent().slideDown()
    });
    $("#id_history-psych_had_services_1").click(function(){ 
        $("#id_history-psych_services").parent().slideUp(); 
    });
    if(!$('#id_history-psych_had_medications_0').attr('checked'))
    {
        $("#id_history-psych_medications").parent().hide(); 
    }
    $("#id_history-psych_had_medications_0").click(function(){ 
        $("#id_history-psych_medications").parent().slideDown()
    });
    $("#id_history-psych_had_medications_1").click(function(){ 
        $("#id_history-psych_medications").parent().slideUp(); 
    });
    if(!$('#id_history-med_taking_medications_0').attr('checked'))
    {
        $("#id_history-med_medications").parent().hide(); 
    }
    $("#id_history-med_taking_medications_0").click(function(){ 
        $("#id_history-med_medications").parent().slideDown()
    });
    $("#id_history-med_taking_medications_1").click(function(){ 
        $("#id_history-med_medications").parent().slideUp(); 
    });
    if(!$('#id_history-med_has_problems_0').attr('checked'))
    {
        $("#id_history-med_problems").parent().hide(); 
    }
    $("#id_history-med_has_problems_0").click(function(){ 
        $("#id_history-med_problems").parent().slideDown()
    });
    $("#id_history-med_has_problems_1").click(function(){ 
        $("#id_history-med_problems").parent().slideUp(); 
    });
    if(!$('#id_history-med_has_allergies_0').attr('checked'))
    {
        $("#id_history-med_allergies").parent().hide(); 
    }
    $("#id_history-med_has_allergies_0").click(function(){ 
        $("#id_history-med_allergies").parent().slideDown()
    });
    $("#id_history-med_has_allergies_1").click(function(){ 
        $("#id_history-med_allergies").parent().slideUp(); 
    });
    if(!$('#id_history-familiy_has_problems_0').attr('checked'))
    {
        $("#id_history-family_problems").parent().hide(); 
    }
    $("#id_history-familiy_has_problems_0").click(function(){ 
        $("#id_history-family_problems").parent().slideDown()
    });
    $("#id_history-familiy_has_problems_1").click(function(){ 
        $("#id_history-family_problems").parent().slideUp(); 
    });
    if(!$('#id_history-social_uses_caffeine_0').attr('checked'))
    {
        $("#id_history-social_caffeine").parent().hide(); 
    }
    $("#id_history-social_uses_caffeine_0").click(function(){ 
        $("#id_history-social_caffeine").parent().slideDown()
    });
    $("#id_history-social_uses_caffeine_1").click(function(){ 
        $("#id_history-social_caffeine").parent().slideUp(); 
    });
    if(!$('#id_history-social_uses_tobacco_0').attr('checked'))
    {
        $("#id_history-social_tobacco").parent().hide(); 
    }
    $("#id_history-social_uses_tobacco_0").click(function(){ 
        $("#id_history-social_tobacco").parent().slideDown()
    });
    $("#id_history-social_uses_tobacco_1").click(function(){ 
        $("#id_history-social_tobacco").parent().slideUp(); 
    });
    if(!$('#id_history-social_uses_alcohol_0').attr('checked'))
    {
        $("li.alcohol").hide(); 
    }
    $("#id_history-social_uses_alcohol_0").click(function(){ 
        $("li.alcohol").slideDown()
        $("li.alcohol").css('display','inline-block');
    });
    $("#id_history-social_uses_alcohol_1").click(function(){ 
        $("li.alcohol").slideUp(); 
    });
    if(!$('#id_history-social_uses_drugs_0').attr('checked'))
    {
        $("#id_history-social_drugs").parent().hide(); 
    }
    $("#id_history-social_uses_drugs_0").click(function(){ 
        $("#id_history-social_drugs").parent().slideDown()
    });
    $("#id_history-social_uses_drugs_1").click(function(){ 
        $("#id_history-social_drugs").parent().slideUp(); 
    });
    if(!$('#id_history-social_has_legal_problems_0').attr('checked'))
    {
        $("#id_history-social_legal_problems").parent().hide(); 
    }
    $("#id_history-social_has_legal_problems_0").click(function(){ 
        $("#id_history-social_legal_problems").parent().slideDown()
    });
    $("#id_history-social_has_legal_problems_1").click(function(){ 
        $("#id_history-social_legal_problems").parent().slideUp(); 
    });
    if(!$('#id_history-rep_was_pregnant_0').attr('checked'))
    {
        $("#id_history-rep_pregnancy_details").parent().hide(); 
    }
    $("#id_history-rep_was_pregnant_0").click(function(){ 
        $("#id_history-rep_pregnancy_details").parent().slideDown()
    });
    $("#id_history-rep_was_pregnant_1").click(function(){ 
        $("#id_history-rep_pregnancy_details").parent().slideUp(); 
    });
    if(!$('#id_history-rep_uses_contraception_0').attr('checked'))
    {
        $("#id_history-rep_contraception").parent().hide(); 
    }
    $("#id_history-rep_uses_contraception_0").click(function(){ 
        $("#id_history-rep_contraception").parent().slideDown()
    });
    $("#id_history-rep_uses_contraception_1").click(function(){ 
        $("#id_history-rep_contraception").parent().slideUp(); 
    });
    
});