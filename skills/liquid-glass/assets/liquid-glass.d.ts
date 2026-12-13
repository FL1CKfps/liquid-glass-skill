export type GlassOptions = {
  level?:number
  wallpaper?:string
  placement?:()=>[number,number]
}
export declare const profiles:readonly {name:string;depth:number;blur:number}[]
export declare function mountGlass(root?:HTMLElement, options?:GlassOptions):{setLevel:(level:number)=>void;destroy:()=>void}
export declare function levelOf(value:unknown):number
export declare function spring(count?:number,damping?:number,frequency?:number):number[]
export declare function opticalField(width:number,height:number,radius:number,resolution?:number):{w:number;h:number;band:number;pixels:Uint8ClampedArray}
