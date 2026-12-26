package com.dunbaobao.study;

import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;

@CapacitorPlugin(name="StudyVoice")
public class StudyVoice extends Plugin {
    private TextToSpeech engine;
    private volatile boolean ready;
    private PluginCall current;
    private String requestId;

    @Override public void load() {
        engine = new TextToSpeech(getContext(), status -> {
            ready = status == TextToSpeech.SUCCESS && engine != null
                && engine.setLanguage(Locale.US) >= 0;
        });
        engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) {}
            @Override public void onDone(String id) { finish(id, true); }
            @Override public void onError(String id) { finish(id, false); }
        });
    }

    private synchronized void finish(String id, boolean ok) {
        if (current == null || !requestId.equals(id)) return;
        PluginCall completed = current;
        current = null;
        if (ok) completed.resolve(); else completed.reject("Speech unavailable");
    }

    @PluginMethod public synchronized void speak(PluginCall call) {
        String text = call.getString("text", "");
        if (!ready || text.isEmpty() || text.length() > 1800) {
            call.reject("English voice unavailable");
            return;
        }
        cancel();
        current = call;
        requestId = call.getCallbackId();
        engine.setSpeechRate(Math.max(0.5f, Math.min(1.2f, call.getFloat("rate", 0.9f))));
        if (engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, requestId) == TextToSpeech.ERROR)
            finish(requestId, false);
    }

    private synchronized void cancel() {
        finish(requestId, false);
        if (engine != null) engine.stop();
    }
    @PluginMethod public void stop(PluginCall call) { cancel(); call.resolve(); }
    @Override protected void handleOnPause() { cancel(); }
    @Override protected synchronized void handleOnDestroy() {
        ready = false;
        cancel();
        if (engine != null) engine.shutdown();
        engine = null;
    }
}
