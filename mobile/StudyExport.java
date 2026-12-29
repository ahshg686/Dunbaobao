package com.dunbaobao.study;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "StudyExport")
public class StudyExport extends Plugin {
    // Keep only the system-selected destination, never a general file path.
    private boolean choosing;
    private Uri destination;

    @PluginMethod
    public synchronized void choose(PluginCall call) {
        String name = call.getString("name", "");
        if (!name.matches("[a-zA-Z0-9一-龥_-]{1,96}\\.(json|csv)")) {
            call.reject("文件名无效");
            return;
        }
        if (choosing) {
            call.reject("请先完成上一次保存");
            return;
        }
        destination = null;
        choosing = true;
        Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType(name.endsWith(".json") ? "application/json" : "text/csv")
            .putExtra(Intent.EXTRA_TITLE, name);
        try {
            startActivityForResult(call, picker, "selected");
        } catch (RuntimeException e) {
            choosing = false;
            call.reject("无法打开文件选择器");
        }
    }

    @ActivityCallback
    private synchronized void selected(PluginCall call, ActivityResult result) {
        choosing = false;
        if (call == null) return;
        Intent data = result.getData();
        Uri uri = data == null ? null : data.getData();
        if (result.getResultCode() == Activity.RESULT_OK && uri != null && "content".equals(uri.getScheme())) {
            destination = uri;
        }
        JSObject answer = new JSObject();
        answer.put("selected", destination != null);
        call.resolve(answer);
    }

    // A separate call keeps the archive out of the activity's saved state.
    @PluginMethod
    public synchronized void write(PluginCall call) {
        Uri uri = destination;
        destination = null;
        String text = call.getString("text");
        if (uri == null || text == null || text.isEmpty()) {
            call.reject("请重新选择保存位置");
            return;
        }
        try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (out == null) throw new IOException();
            out.write(text.getBytes(StandardCharsets.UTF_8));
        } catch (IOException | RuntimeException e) {
            call.reject("保存失败，请检查存储空间和保存位置");
            return;
        }
        call.resolve();
    }
}
