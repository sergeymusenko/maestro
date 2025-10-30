// settings
var AS_defDuration=500; // millisec
var AS_defTimeTick=10;  // millisec
var AS_defNnonLinear=2; // 0-linear, 1-cos; 2-2*cos
var AS_useHomeEnd=1;    // use Home/End key handler

// how to use: <a href='#ahchor' onclick="return anchorScroller(this)">go to ahchor</a>
function anchorScroller( el, duration, nonLinear ) {
	// check event src
	if((typeof el!='object') || (typeof el.href!='string')) return true;
	// set a duration
	this.duration=(typeof duration=='undefined') ? AS_defDuration:duration;
	// set a nonLinear
	this.nonLinear=(typeof nonLinear=='undefined') ? AS_defNnonLinear:nonLinear;
	// get a destination obj
	var address=el.href.split('#');
	if(address.length<2) return true;
	address=address[address.length-1];
	el=0;
	for(var i=0; i<document.anchors.length; i++) if(document.anchors[i].name==address) {el=document.anchors[i];break;}
	if(el===0) return true;
	// get start - from where we're starting
	this.startY=document.documentElement.scrollTop || window.pageYOffset || document.body.scrollTop;
	// get a destination - where to stop
	this.stopY=0;
	do {this.stopY+=el.offsetTop;} while(el=el.offsetParent);
	this.stopY=this.stopY - this.startY;
	// fix scroll distance
	this.winY=document.documentElement.clientHeight || window.innerHeight || document.body.clientHeight;
	this.docY=Math.max(document.documentElement.scrollHeight,document.documentElement.clientHeight);
//alert(this.startY+' - '+this.stopY+' - '+this.winY+' - '+ this.docY);return false;
	if(this.stopY>this.docY-this.winY) this.stopY=this.docY-this.winY;
	// nothing to scroll?
	if( this.stopY==0 ) return false;
	// scroll is currently running?
	if(window.AS_timer) clearInterval(window.AS_timer);
	// scroll it!
	var date=new Date();
	this.start=date.getTime();
	window.AS_timer=setInterval(function() {
		var date=new Date();
		var X=(date.getTime() - this.start) / this.duration;
		if(X > 1) X=1;
		if(this.nonLinear==0) var Y=X;
		else if(this.nonLinear==1) var Y=-Math.cos(X*Math.PI)/2 + 0.5;
		else var Y=-Math.cos(Math.sin(Math.sin(X*Math.PI/2)*Math.PI/2)*Math.PI)/2 + 0.5;
		cY=Math.round(this.startY + this.stopY*Y);
		document.documentElement.scrollTop=cY;
		document.body.scrollTop=cY;
		if(X==1) {clearInterval(this.AS_timer); this.timer=false;}
	}, this.AS_defTimeTick);
	return false;
}

// serve buttons Home and End
function homeEndScroller( e ) {
	// get start - from where we're starting
	window.AS_startY=document.documentElement.scrollTop || window.pageYOffset || document.body.scrollTop;
	if( typeof(e)=='number' ) { // direct scroll to Y position
		window.AS_stopY=e;
	} else {
		// get event objrct
		var e=e||window.event;
		// get key code
		var c=e.charCode||e.keyCode;
		// test evebt src - no action for inputs
		var src=event.target||event.srcElement, srcTag=(src.tagName||'?').toLowerCase();
		if(srcTag=='input'||srcTag=='select'||srcTag=='textarea') return false;
		// get a destination - where to stop
		if(c==35)/* end */{
			window.AS_stopY=Math.max(document.documentElement.scrollHeight,document.documentElement.clientHeight);
			window.AS_stopY-=document.documentElement.clientHeight || window.innerHeight || document.body.clientHeight;
		} else if(c==36&&!e.altKey)/* home */{
			window.AS_stopY=0;
		} else return true; /* alien key - just return */
	}
	window.AS_stopY=window.AS_stopY - window.AS_startY;
	// clear std event
	e.keyCode=null;
	e.cancelBubble=true;
	e.returnValue=false;
	// nothing to scroll?
	if( window.AS_stopY==0 ) return false;
	// scroll is currently running?
	if(window.AS_timer) clearInterval(window.AS_timer);
	// scroll it!
	var date=new Date();
	window.AS_start=date.getTime();
	window.AS_timer=setInterval(function() {
		var date=new Date();
		var X=(date.getTime() - this.AS_start) / this.AS_defDuration;
		if(X > 1) X=1;
		if(this.AS_defNnonLinear==0) var Y=X;
		else if(this.AS_defNnonLinear==1) var Y=-Math.cos(X*Math.PI)/2 + 0.5;
		else var Y=-Math.cos(Math.sin(Math.sin(X*Math.PI/2)*Math.PI/2)*Math.PI)/2 + 0.5;
		cY=Math.round(this.AS_startY+this.AS_stopY*Y);
		document.documentElement.scrollTop=cY;
		document.body.scrollTop=cY;
		if(X==1) { clearInterval(this.AS_timer); this.AS_timer=false;}
	}, this.AS_defTimeTick);
	return false;
}
if(AS_useHomeEnd) {
	if(window.document.addEventListener) window.document.addEventListener("keydown", homeEndScroller, false);
	else window.document.attachEvent("onkeydown", homeEndScroller);
}
