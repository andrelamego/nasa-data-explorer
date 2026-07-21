import { CalendarDays, Camera, ChevronDown, Rocket } from "lucide-react";
import { marsApi } from "../services/marsApi.js";

export default function MarsFilters({
    rover,
    setRover,
    earthDate,
    setEarthDate,
    camera,
    setCamera,
}) {
    const rovers = marsApi.getAllRovers();
    const cameras = [
        { name: "Any camera", abbr: "" },
        ...Object.values(marsApi.getAvailableCameras(rover)),
    ];

    return (
        <div className="rounded-2xl border border-white/10 bg-space-800/60 backdrop-blur shadow-[0_18px_70px_rgba(0,0,0,0.45)] p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <Rocket size={16} className="text-orbit-400" />
                    <div className="flex-1">
                        <p className="font-mono text-[11px] tracking-widest text-stellar-400">ROVER</p>
                        <div className="relative mt-1">
                            <select
                                value={rover}
                                onChange={(e) => {
                                    setRover(e.target.value);
                                    setCamera(null);
                                }}
                                className="w-full bg-transparent text-sm text-stellar-100 outline-none appearance-none pr-8"
                            >
                                {rovers.map((r) => (
                                    <option key={r} value={r} className="bg-space-900">
                                        {r}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={16} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-stellar-400" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <CalendarDays size={16} className="text-orbit-400" />
                    <div className="flex-1">
                        <p className="font-mono text-[11px] tracking-widest text-stellar-400">EARTH DATE</p>
                        <input
                            type="date"
                            value={earthDate}
                            onChange={(e) => setEarthDate(e.target.value)}
                            max={new Date().toISOString().split("T")[0]}
                            min="2004-01-01"
                            className="mt-1 w-full bg-transparent text-sm text-stellar-100 outline-none"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <Camera size={16} className="text-orbit-400" />
                    <div className="flex-1">
                        <p className="font-mono text-[11px] tracking-widest text-stellar-400">CAMERA</p>
                        <div className="relative mt-1">
                            <select
                                value={camera || ""}
                                onChange={(e) => setCamera(e.target.value || null)}
                                className="w-full bg-transparent text-sm text-stellar-100 outline-none appearance-none pr-8"
                            >
                                {cameras.map((c) => (
                                    <option key={c.abbr || "any"} value={c.abbr} className="bg-space-900">
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={16} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-stellar-400" />
                        </div>
                    </div>
                </div>
            </div>

            <p className="mt-3 text-xs text-stellar-400/80">
                Tip: Some filters return no photos. Try switching rover or camera.
            </p>
        </div>
    );
}
