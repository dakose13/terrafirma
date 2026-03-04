;(function($){
    var MSGD_DATA_NAME = 'msgD'
    var DEFAULTS = {
        dialog_class: 'msgD',
        content_class: 'msgD_content',
        list_class: 'msgD_list',
        list_item_class: 'msgD_list_item'
    }
    var MAXIMUM_TOP = -10
    var HIDDEN_OFFSET = 30
    $.fn.msgD = function(method_name){
        if(!method_name){
            method_name = "init";
        }
        var args = Array.prototype.slice.call(arguments, 1) // remove method_name
        var method = msg_methods[method_name]
        if(method){
            return method.apply(this, args);
        }
    }
    $.fn.msgD.defaults = DEFAULTS

    var msg_methods = {
        init: function(options){
            return $(this).each(function(){
                var self = $(this);
                var options = $.extend({}, $.fn.msgD.defaults, options)
                var msgD = self.data(MSGD_DATA_NAME)
                if(!msgD){// check if already initialized
                    msgD = {
                        html: _init_html(options.dialog_class, 
                                         options.content_class, 
                                         options.list_class, 
                                         options.list_item_class),
                        options: options
                    }
                    msgD.html.dialog.appendTo(self);
                    self.data(MSGD_DATA_NAME, msgD)
                    self.msgD("hide", null, true)
                }
            })
        },
        add_message: function(options){
            options = options || {}
            messages = options.message || []
            end_callback = options.end || null
            add_callback = options.add || null
            animate = options.animate == false ? false : true
            classes = options.classes || ""
            if(messages === undefined){
                messages = ""
            }
            if(typeof(messages) == "string"){
                messages = [messages]
            }
            return $(this).each(function(){
                var self = $(this)
                var msgD = self.data(MSGD_DATA_NAME)
                if(msgD){
                    var parent = msgD.html.messages_list
                    for(var i in messages){
                        var message = messages[i]
                        var item = msgD.html.messages_list_item.clone().html(message)
                        item.addClass(classes)
                        _add_item(parent, item, add_callback, !animate)
                    }
                    if($.isFunction(end_callback)){
                        end_callback()
                    }
                }
            })
        },
        clear: function(callback){
            return $(this).each(function(){
                var self = $(this)
                var msgD = self.data(MSGD_DATA_NAME)
                if(msgD){   
                    var parent = msgD.html.messages_list
                    parent.html("")
                    if(callback){
                        callback()
                    }
                }
            })
        },
        hide: function(callback, dont_animate){
            var self = $(this)
            var msgD = self.data(MSGD_DATA_NAME)
            if(msgD){   
                var content = msgD.html.content
                var height = content.outerHeight()
                if(dont_animate){
                    content.css({"margin-top":-height-HIDDEN_OFFSET, opacity:0})
                    if($.isFunction(callback)){
                        callback()
                    }
                }else{
                    content.animate({"margin-top":-height-HIDDEN_OFFSET}, function(){
                        content.css({opacity:0})
                        if($.isFunction(callback)){
                            callback()
                        }
                    })
                }
                msgD.hidden = true
            }
        },
        show: function(callback){
            var self = $(this)
            var msgD = self.data(MSGD_DATA_NAME)
            if(msgD){   
                var content = msgD.html.content
                var height = content.outerHeight()
                content.css({"margin-top":-height-HIDDEN_OFFSET, opacity:1})
                content.animate({"margin-top":MAXIMUM_TOP}, function(){
                    if($.isFunction(callback)){
                        callback()
                    }
                })
                msgD.hidden = false
            }
        },
        reset: function(callback){
            var self = $(this)
            self.msgD("hide", function(){
                self.msgD("clear", function(){
                    if($.isFunction(callback)){
                        callback()
                    }
                })
            })
        },
        set_message: function(options){
            new_options = $.extend({}, options, {
                animate:false
            })
            return $(this).each(function(){
                var self = $(this)
                self.msgD("reset", function(){
                    self.msgD("add_message", new_options);
                    self.msgD("show")
                    if($.isFunction(options.end)){
                        options.end()
                    }
                })
            });
        }
    }
    function _add_item(parent, item, callback, dont_animate){
        parent.append(item)
        var orig_w = item.width()
        var orig_h = item.height()
        if(dont_animate){
            if(callback){
                callback()
            }
        }else{
            item.css({
                height: 0,
                width: 0,
                opacity:0.0,
                "text-indent":"-300%"
            })
            item.animate({
                height: orig_h,
                width: orig_w,
            }, function(){
                item.animate({
                    "text-indent": 0,
                    opacity: 1.0
                }, function(){
                    if(callback){
                        callback()
                    }
                })
            })
        }
    }

    function _init_html(dialog_class, content_class, list_class, list_item_class){
        var dialog = $('<div/>', {
            'class': dialog_class
        })
        var content = $('<div/>', {
            'class': content_class
        })
        var messages_list = $('<ul/>', {
            'class': list_class
        })
        var messages_list_item = $('<li/>', {
            'class': list_item_class
        })
        dialog.append(content)
        content.append(messages_list)
        return {
            dialog: dialog,
            content: content,
            messages_list: messages_list,
            messages_list_item: messages_list_item
        }
    }
}(jQuery))