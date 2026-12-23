#!/usr/bin/perl
# Shorts renderer for the Mac: renders every *.job.tar put in the queue folder, without Claude (no usage).
# A job is a self-contained web page (made by `python3 auto.py job work/<story>`). It only ever runs inside the browser's own sandbox; no script from a job is run on the Mac.
# worker.pl            render everything waiting, then exit (launchd starts it when the queue folder changes and once a minute)
# worker.pl --selftest check that the browser has the graphics chip and the video encoder
use strict; use warnings; use IO::Socket::INET; use IO::Select; use Fcntl ':flock'; use File::Temp 'tempdir'; use POSIX ':sys_wait_h';
my $H=$ENV{SHORTS_HOME}||"$ENV{HOME}/Library/Application Support/ShortsRenderer"; my $M=$ENV{SHORTS_DIR}||"$ENV{HOME}/Movies/LaughedThenRight";
my ($Q,$O)=("$M/queue","$M/done"); mkdir $_ for $M,$Q,$O;
open(my $lk,'>',"$H/lock") or die "lock: $!"; flock($lk,LOCK_EX|LOCK_NB) or exit 0;   # one render at a time
open(my $bf,'<',"$H/browser") or die "run install.sh first\n"; chomp(my $B=<$bf>);
$SIG{PIPE}='IGNORE'; my %T=(html=>'text/html; charset=utf-8',js=>'text/javascript',json=>'application/json',ttf=>'font/ttf',m4a=>'audio/mp4');
sub put{my($f,$t)=@_;open(my $h,'>',"$f.tmp") or return;print $h $t;close $h;rename "$f.tmp",$f}
sub status{put("$Q/status.txt",scalar(localtime)."  $_[0]\n")}

# serve folder $d to the browser until it posts the finished video (or a result / an error); returns (ok, message)
sub run{my($d,$save,$name,$limit)=@_;
  my $s=IO::Socket::INET->new(LocalAddr=>'127.0.0.1',LocalPort=>0,Listen=>32,ReuseAddr=>1) or return(0,"server: $!");
  my $u='http://127.0.0.1:'.$s->sockport.'/index.html'; my $prof=tempdir(CLEANUP=>1);
  my $pid=fork; if(!$pid){close $s;setpgrp(0,0);open STDOUT,'>','/dev/null';open STDERR,'>',"$H/browser.log";
    exec $B,'--headless=new',"--user-data-dir=$prof",'--no-first-run','--no-default-browser-check','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--window-size=1080,1920','--force-device-scale-factor=1',split(' ',$ENV{SHORTS_FLAGS}//'--use-angle=metal'),$u or POSIX::_exit(1)}
  my $sel=IO::Select->new($s); my $t0=time; my $seen=time; my @r;
  while(!@r){
    if(waitpid($pid,WNOHANG)==$pid){$pid=0;@r=(0,'the browser closed by itself');last}
    if(time-$t0>$limit||time-$seen>300){@r=(0,'no progress for too long');last}
    next unless $sel->can_read(1); my $c=$s->accept or next; binmode $c; $c->timeout(20);
    my $l=<$c>; next unless defined $l; my($m,$p)=$l=~m{^(\w+) (/[^ ?]*)} or next; my $n=0; while(defined(my $h=<$c>)){last if $h=~/^\r?\n$/;$n=$1 if $h=~/^content-length:\s*(\d+)/i}
    $seen=time; my $ok="HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Length: ";
    if($m eq 'POST'){
      if($p eq '/save'&&$save){open(my $f,'>:raw',"$save.part") or do{@r=(0,"cannot write the video: $!");last};my $got=0;while($got<$n){my $k=read($c,my $b,$n-$got<1<<20?$n-$got:1<<20);last unless $k;print $f $b;$got+=$k}close $f;
        if($got==$n&&$n>10000){rename "$save.part",$save;@r=(1,'saved')}else{unlink "$save.part";@r=(0,"the video was cut off ($got of $n)")}}
      else{my $b='';read($c,$b,$n<4000?$n:4000);if($p eq '/progress'){status("$name: $b")}elsif($p eq '/result'){@r=(1,$b)}elsif($p eq '/error'){@r=(0,$b)}}
      print $c $ok."0\r\n\r\n"}
    else{(my $f=$p)=~s/%20/ /g;if($f!~/\.\./&&-f "$d$f"&&open(my $h,'<:raw',"$d$f")){my($e)=$f=~/\.(\w+)$/;print $c $ok.(-s $h)."\r\nContent-Type: ".($T{$e||''}||'application/octet-stream')."\r\nCache-Control: no-store\r\n\r\n";while(read($h,my $b,1<<20)){print $c $b}}
      else{print $c "HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 0\r\n\r\n"}}
    close $c}
  if($pid){kill 'TERM',-$pid;for(1..20){last if waitpid($pid,WNOHANG)==$pid;select undef,undef,undef,.25;kill 'KILL',-$pid if $_==16}}
  return @r}

if(($ARGV[0]||'') eq '--selftest'){my $d=tempdir(CLEANUP=>1);put("$d/index.html",<<'P');my($ok,$m)=run($d,'','test',60);print $ok?"$m\n":"FAILED: $m\n";exit($ok&&$m!~/^FAILED/?0:1)}
<script type="module">try{const g=document.createElement('canvas').getContext('webgl2'),x=g&&g.getExtension('WEBGL_debug_renderer_info'),r=g?g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER):'none';
const v=(await VideoEncoder.isConfigSupported({codec:'avc1.640033',width:1080,height:1920,bitrate:14e6,framerate:30})).supported;
await fetch('/result',{method:'POST',body:(!g||/swiftshader|llvmpipe/i.test(r)||!v?'FAILED: ':'OK: ')+'graphics '+r+', video encoder '+(v?'yes':'no')});}catch(e){fetch('/error',{method:'POST',body:String(e)})}</script>
P
while(1){my($j)=sort{-M $b<=>-M $a}grep{time-(stat $_)[9]>3}glob("'$Q'/*.job.tar") or last;   # oldest first, and only once it is fully copied
  my($n)=$j=~m{([^/]+)\.job\.tar$}; my $d=tempdir(CLEANUP=>1); my $t=time; status("$n: starting"); my($ok,$m);
  if(system('tar','-xf',$j,'-C',$d)){($ok,$m)=(0,'the job file is broken')}else{my $aw;if($^O eq 'darwin'){$aw=fork;if(!$aw){exec '/usr/bin/caffeinate','-i','-w',getppid or POSIX::_exit(1)}}   # keep the Mac awake while it renders
    ($ok,$m)=run($d,"$O/$n.mp4",$n,2700);if($aw){kill 'TERM',$aw;waitpid $aw,0}}
  $ok?unlink($j):rename($j,"$j.failed"); my $s=time-$t; put("$O/$n.txt",($ok?"OK":"FAILED")." after $s s: $m\n"); status("$n: ".($ok?"done in $s s":"FAILED: $m"))}
