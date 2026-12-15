# ACE Music v1 Flash: set up

ACE Music v1 Flash is a song model with vocals in many languages, up to 10 minutes, very fast on an NVIDIA graphics card.

**Nothing goes into the Models folder.** It is not a model file you download into AI Music Studio. The model is run by the separate, free **ACE Music** app ([acemusic.ai](https://acemusic.ai)) on your PC. AI Music Studio only sends the request to that app and takes the finished song.

## What you need

- A PC with an **NVIDIA graphics card, 8 GB video memory or more**. It does not run on the processor, on Vulkan, or on AMD / Intel cards. On those PCs the model is greyed out in the list; use **ACE-Step 1.5 Turbo fast** instead (Settings → AI Engines). Its CPU and Vulkan files belong to that engine, not to ACE Music.
- The ACE Music app from [acemusic.ai](https://acemusic.ai) (releases: [github.com/ACE-Music/ACE-Music-V1-Flash](https://github.com/ACE-Music/ACE-Music-V1-Flash/releases/latest)).

## Set up

1. Install the ACE Music app and start it once. It starts a small service on your PC (127.0.0.1, ports 23765 to 23784). Let it download its own model files the first time.
2. Keep the ACE Music app running.
3. In AI Music Studio open **Create → Model → ACE Music v1 Flash**.
4. The model list shows the state:
   - **runs well:** the ACE Music service was found and is running.
   - **slow here:** the ACE Music app is not running or not found. Start it and open the list again.
   - **greyed out:** no NVIDIA card was found; the tooltip says so.
5. Write style and lyrics as usual and press Create. The song lands in the Library with the model name "ACE Music v1 Flash".

## What does not work with it

LoRA styles, source song and the Steps line are not available with this model (the app leaves them out and says so).

## The MCP server on the ACE Music page

`https://acemusic.ai/mcp-server/` is something else: it lets an AI assistant use ACE's online service. You do **not** need it for this model, and adding it in **Settings → MCP** does not enable the model in Create. See [[MCP]] for what that tab is for.

## If it does not connect

- Is the ACE Music app really running (check its window or the system tray)?
- Did a firewall or antivirus block it? Allow it for local connections.
- Several programs on the same port range are not a problem, but only the ACE Music service is accepted.
- Still stuck? Open an issue and tell us your graphics card, the state the model list shows, and the log from `%APPDATA%\desktop\logs\main.log`.

Licence: free to use, credit "ACE Music" with a link to acemusic.ai (shown in Create and on the About page). More in [[Rights on Your Tracks]].
