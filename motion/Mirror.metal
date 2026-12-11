#include <metal_stdlib>
using namespace metal;

constexpr sampler glass(coord::normalized, address::clamp_to_edge, filter::linear, mip_filter::linear);
constant float3 cool = float3(.61,.79,.91);
constant float3 warm = float3(1.,.745,.49);
float bell(float x) { return exp(-x*x); }
float box(float x, float size, float feather) {
    return 1.-smoothstep(size-feather,size+feather,abs(x));
}

// Two dispersing wave trains and the rebound of the central impact cavity.
// World units are measured relative to the vertical field at the focus plane.
float elevation(float r, float age) {
    float front = .018 + .653 * age;
    float width = .049 + .051 * age;
    float phase = (r-front)/width;
    float central = -.067 * bell((age-.21)/.19) + .026*bell((age-.50)/.15) - .009*bell((age-.76)/.20);
    float collar = .040 * bell(phase) - .017 * bell(phase+1.48);
    float waves = .009 * bell((phase-2.)/3.1) * sin(3.86*phase-.47*phase*phase/5.+.68);
    return smoothstep(0.,.135,age) * (central*bell(r/(.081+.26*age)) +
        (collar+waves*smoothstep(.0,.34,age))*exp(-age*1.31)*smoothstep(0.,.12,r));
}

// Trace the first intersection, including the near face that hides the cavity.
float3 surface(float3 origin, float3 ray, float age) {
    float base = -origin.y/min(-.001,ray.y);
    if (age <= 0. || age > 2.36 || ray.y > -.015) return origin + ray*base;
    float reach = (.061*exp(-age*1.16)+.008)/-ray.y;
    float lo=base-reach, hi=base+reach*1.45;
    for(int j=1;j<=28;j++) {
        float d=base-reach+reach*(2.45/28.)*j;
        float3 pt=origin+ray*d;
        if(pt.y<=elevation(length(pt.xz),age)){hi=d; break;}
        lo=d;
    }
    for(int j=0;j<9;j++) {
        float mid=(lo+hi)*.5;
        float3 pt=origin+ray*mid;
        if(pt.y>elevation(length(pt.xz),age))lo=mid;
        else hi=mid;
    }
    return origin+ray*((lo+hi)*.5);
}

// A row of rectangular skylights, two amber practicals and a long softbox.
// The curved drop sees the same high-contrast lights as the surface below it.
float3 studio(float3 d, float blur, float t) {
    float3 col=float3(.037,.084,.112)+cool*(.09+.058*d.y);
    float k=d.y+.16*d.x-.033*sin(7.*d.x+t*.6);
    float lamp=bell((d.x-.48)/.31)*smoothstep(-.3,.25,d.x);
    float band=.28*bell((k-.159)/(.087+blur))+.96*bell((k-.188)/(.014+blur))*.014/(.014+blur);
    band+=.56*bell((k-.31)/(.023+blur))*.023/(.023+blur);
    col+=warm*lamp*band;
    col+=warm*.52*bell((d.x-.35)/.16)*bell((d.y+.04)/.15);
    col+=cool*.16*bell((d.x+.28)/.38)*bell((k-.24)/.07);
    float2 ceiling=float2(d.x,d.z)/max(.01,d.y);
    ceiling.x+=.18*ceiling.y-.09;
    float panels=box(ceiling.x,.47,.022+blur)*box(ceiling.y+.58,.95,.03+blur);
    float bars=box(fract(ceiling.x*3.1)-.5,.479,.017+blur)*box(fract(ceiling.y*5.)-.5,.465,.018+blur);
    col+=cool*panels*(.10+.48*bars)*smoothstep(.0,.4,d.y);
    col+=warm*box(d.x-.68,.055,.014)*box(d.y+.19,.43,.075)*.66;
    col+=cool*box(d.x+.88,.019,.009)*box(d.y-.06,.35,.04)*.36;
    return col;
}

float3 droplet(float3 ray,float3 n,texture2d<float> hall,float t) {
    float3 d=reflect(ray,n);
    float edge=pow(1.-saturate(dot(-ray,n)),3.);
    float3 sky=studio(d,.002,t);
    float2 reflected=float2(.525+.37*d.x,.31-.3*d.y);
    float3 detail=hall.sample(glass,reflected,level(.83)).rgb;
    float3 col=float3(.028,.075,.104)+sky*(.44+.52*edge)+pow(detail,float3(2.))*float3(.27,.39,.44);
    col*=.54+.46*smoothstep(-.24,.18,n.y);
    float caustic=bell((length(n.xy)-.80)/.128)*smoothstep(.0,.72,-n.y);
    col+=warm*caustic*(.10+1.19*bell((n.x-.48)/.35)+.74*bell((n.x+.6)/.12));
    col+=edge*(cool*.43+warm*.58*max(0.,-n.y));
    return col;
}

float3 shot(float2 uv,float2 lens,float t,texture2d<float> hall) {
    float age=t-.965;
    float lift=smoothstep(.83,2.82,t);
    float pitch=.153+.44*lift;
    float3 forward=float3(0,-sin(pitch),-cos(pitch));
    float3 up=float3(0,cos(pitch),-sin(pitch));
    float3 right=float3(1,0,0);
    float distance=1.42-.235*smoothstep(.0,1.79,t);
    float3 target=float3(0,.098*(1.-smoothstep(.70,1.64,t)),0);
    float2 p=(uv-.5)*float2(1.5,-1.);
    float3 aperture=(lens.x*right+lens.y*up)*(.019-.013*lift);
    float3 origin=target-distance*forward+aperture;
    float3 ray=normalize(forward+(p.x*right+p.y*up)/1.34-aperture/distance);
    float3 pt=surface(origin,ray,age);
    float r=length(pt.xz);
    float slope=(elevation(r+.0007,age)-elevation(r-.0007,age))/.0014;
    float2 gradient=pt.xz/max(.0001,r)*slope;
    gradient+=.003*float2(sin(11.*pt.x+2.*pt.z+t),cos(4.*pt.x-6.*pt.z+t));
    float3 normal=normalize(float3(-gradient.x,1,-gradient.y));
    float3 reflected=reflect(ray,normal);
    float blur=.002+min(.082,abs(pt.z)*.035);
    float3 liquid=studio(reflected,blur,t);
    float fresnel=pow(1.-saturate(dot(normal,-ray)),4.);
    liquid=liquid*(.60+.37*fresnel)+float3(.009,.039,.055);
    liquid+=cool*.053*bell((r-.155)/.36);
    // Long tungsten strips on the building's right wall.
    float lightAxis=reflected.y+.214*reflected.x;
    float strip=bell((lightAxis-.315)/(.012+blur*.62))*1.18 +
        bell((lightAxis-.446)/(.023+blur))*.64 +
        bell((lightAxis-.68)/(.035+blur))*.48;
    float side=bell((reflected.x-.354)/.183);
    liquid+=warm*strip*side*(.87+.5*fresnel);
    liquid+=float3(.68,.795,.81)*.6*bell((reflected.y-.38)/(.006+blur))*bell((reflected.x+.26)/.25);
    liquid*=1.-.62*bell(r/.162)*(1.-smoothstep(-.055,.12,age));
    float3 background=float3(.028,.062,.077)+cool*.10*bell((p.y-.12)/.25);
    background+=warm*.55*bell((p.x-.56)/.15)*bell((p.y-.4)/.17);
    background+=warm*.12*bell((p.x-.46)/.24)*bell((p.y-.24)/.13);
    liquid=mix(background,liquid,1.-smoothstep(-.103,.038,ray.y));

    if(age<.28){
        float fall=t/.965;
        float radius=.112*(1.-.45*smoothstep(.0,.16,age));
        float3 center=float3(0,.242-.130*fall*fall*fall-.193*smoothstep(0.,.19,age),0);
        for(int mirror=1;mirror>=0;--mirror) {
            float3 c=center;
            if(mirror)c.y=-center.y;
            float3 offset=origin-c;
            float b=dot(offset,ray);
            float disc=b*b-dot(offset,offset)+radius*radius;
            if(disc<=0.)continue;
            float3 hit=origin-ray*(b+sqrt(disc));
            if(mirror==0 && (hit.y<elevation(length(hit.xz),age) || (age>0. && distance_squared(origin,hit)>distance_squared(origin,pt))))continue;
            if(mirror==1 && (hit.y>0. || age>.08))continue;
            float3 n=normalize(hit-c);
            float3 view=ray;
            if(mirror){n.y=-n.y;view.y=-view.y;}
            float3 enamel=droplet(view,n,hall,t);
            float opacity=mirror? .72*(1.-smoothstep(-.03,.08,age))*bell((p.y+.19)/.147) : 1.;
            liquid=mix(liquid,enamel,opacity);
        }
    }

    // Follow the roof reflection as the focal plane shifts to the hall.
    float reveal=smoothstep(1.38,2.70,t);
    float settle=smoothstep(2.18,3.93,t);
    float zoom=mix(2.84,1.,settle);
    float2 center=mix(float2(.58,.176),float2(.5),settle);
    float2 photo=center+(uv-.5)/zoom;
    float2 reflectedAngle=reflected.xy-float2(ray.x,-ray.y);
    photo+=float2(.28,-.30)*reflectedAngle*(1.-smoothstep(2.29,3.12,t));
    float mip=5.7*(1.-smoothstep(1.57,2.72,t))+.92*(1.-settle);
    float3 room=hall.sample(glass,photo,level(mip)).rgb;
    float3 tinted=room*float3(.67,.81,.89)+float3(.021,.069,.089);
    float3 coated=tinted+liquid*.27*(1.-smoothstep(2.00,2.94,t));
    float3 result=mix(liquid,coated,reveal);
    result=mix(result,room,smoothstep(2.52,3.82,t));
    float vignette=1.-.53*dot(p,p)*(1.-settle);
    return saturate(result*vignette);
}

kernel void render(texture2d<float> hall [[texture(0)]],
                   texture2d<float, access::write> frame [[texture(1)]],
                   constant float &time [[buffer(0)]],uint2 pixel [[thread_position_in_grid]]) {
    float2 size=float2(frame.get_width(),frame.get_height());
    float2 uv=(float2(pixel)+.5)/size;
    // Stratified lens samples give real defocus to reflections and the foreground.
    int samples=time<2.86? 28 : 4;
    float3 color=0.;
    float seed=fract(52.982*fract(dot(float2(pixel),float2(.06711,.00583))));
    for(int i=0;i<samples;i++) {
        float a=2.39996*i+seed*6.283185;
        float2 lens=float2(cos(a),sin(a))*sqrt((float(i)+.5)/samples);
        float2 jitter=fract(float2(.75488,.56984)*float(i)+seed)-.5;
        color+=shot(uv+jitter/size,lens,time+jitter.x*.007,hall);
    }
    float grain=(seed-.5)*.009*(1.-smoothstep(2.6,3.9,time));
    frame.write(float4(color/float(samples)+grain,1.),pixel);
}
