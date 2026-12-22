package com.dragonx.signal.ui

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Message
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.viewmodel.compose.viewModel
import com.dragonx.signal.DragonSignalViewModel
import com.dragonx.signal.R
import com.dragonx.signal.SignalEngine
import kotlinx.coroutines.delay
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.random.Random

private data class FloatingBubble(
    var xRatio: Float,
    var yRatio: Float,
    val radius: Float,
    val speed: Float,
    val phase: Float
)

private data class AmbientSpark(
    var xRatio: Float,
    var yRatio: Float,
    val vxRatio: Float,
    val vyRatio: Float,
    val radius: Float,
    val phase: Float
)

private data class SonarPing(
    val xRatio: Float,
    val yRatio: Float,
    var radius: Float,
    var alpha: Float
)

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun DragonSignalScreen(
    vm: DragonSignalViewModel = viewModel()
) {
    val state by vm.uiState.collectAsState()
    val density = LocalDensity.current

    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    var canGoBack by remember { mutableStateOf(false) }

    BackHandler(enabled = canGoBack) {
        webViewRef?.goBack()
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF09070A))
    ) {
        val screenWidthPx = with(density) { maxWidth.toPx() }
        val screenHeightPx = with(density) { maxHeight.toPx() }
        val systemBars = WindowInsets.systemBars
        val topInsetPx = systemBars.getTop(density).toFloat().coerceAtLeast(24f)
        val bottomInsetPx = systemBars.getBottom(density).toFloat().coerceAtLeast(12f)

        // 1. Embedded Background Website WebView
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { context ->
                val openExternalUri: (Uri) -> Boolean = { uri ->
                    try {
                        context.startActivity(Intent(Intent.ACTION_VIEW, uri))
                        true
                    } catch (_: Exception) {
                        true
                    }
                }
                WebView(context).apply {
                    val hostWebView = this
                    layoutParams = ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                    CookieManager.getInstance().apply {
                        setAcceptCookie(true)
                        setAcceptThirdPartyCookies(hostWebView, true)
                    }
                    webChromeClient = object : WebChromeClient() {
                        override fun onCreateWindow(
                            view: WebView?,
                            isDialog: Boolean,
                            isUserGesture: Boolean,
                            resultMsg: Message?
                        ): Boolean {
                            val transport = resultMsg?.obj as? WebView.WebViewTransport ?: return false
                            val tempWebView = WebView(context).apply {
                                webViewClient = object : WebViewClient() {
                                    override fun shouldOverrideUrlLoading(
                                        popupView: WebView?,
                                        request: WebResourceRequest?
                                    ): Boolean {
                                        val uri = request?.url ?: return true
                                        val scheme = uri.scheme?.lowercase() ?: return true
                                        if (scheme == "http" || scheme == "https") {
                                            hostWebView.loadUrl(uri.toString())
                                        } else {
                                            openExternalUri(uri)
                                        }
                                        return true
                                    }
                                }
                            }
                            transport.webView = tempWebView
                            resultMsg.sendToTarget()
                            return true
                        }
                    }
                    webViewClient = object : WebViewClient() {
                        override fun shouldOverrideUrlLoading(
                            view: WebView?,
                            request: WebResourceRequest?
                        ): Boolean {
                            val uri = request?.url ?: return false
                            val scheme = uri.scheme?.lowercase() ?: return false
                            if (scheme == "http" || scheme == "https") {
                                return false
                            }
                            return openExternalUri(uri)
                        }

                        override fun doUpdateVisitedHistory(
                            view: WebView?,
                            url: String?,
                            isReload: Boolean
                        ) {
                            canGoBack = view?.canGoBack() == true
                        }

                        override fun onPageFinished(view: WebView?, url: String?) {
                            canGoBack = view?.canGoBack() == true
                        }
                    }
                    setDownloadListener { url, _, _, _, _ ->
                        runCatching { Uri.parse(url) }.getOrNull()?.let { openExternalUri(it) }
                    }
                    settings.apply {
                        javaScriptEnabled = true
                        domStorageEnabled = true
                        databaseEnabled = true
                        useWideViewPort = true
                        loadWithOverviewMode = true
                        allowContentAccess = true
                        allowFileAccess = false
                        setSupportMultipleWindows(true)
                        javaScriptCanOpenWindowsAutomatically = true
                        mediaPlaybackRequiresUserGesture = false
                        mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                    }
                    setBackgroundColor(android.graphics.Color.parseColor("#09070A"))
                    loadUrl(SignalEngine.SITE_BACKGROUND_URL)
                    webViewRef = this
                }
            }
        )

        // 2. Atmospheric Rose Vignette + Animated Bubble & Sparkle Overlay (non-blocking touches)
        AtmosphericBubblesOverlay()

        // 3. Portal Reveal Screen Flash Burst
        val flashAlpha = remember { Animatable(0f) }
        LaunchedEffect(state.revealKey) {
            if (state.revealKey > 0) {
                flashAlpha.snapTo(0.65f)
                flashAlpha.animateTo(0f, animationSpec = tween(420))
            }
        }
        if (flashAlpha.value > 0.01f) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .alpha(flashAlpha.value)
                    .background(
                        Brush.radialGradient(
                            colors = listOf(
                                Color(0x9EFFECF6),
                                Color(0x47FF5CA8),
                                Color.Transparent
                            )
                        )
                    )
            )
        }

        // 4. Draggable Rose Quartz Dragon HUD Panel
        val cardWidthDp = (maxWidth * 0.62f).coerceIn(240.dp, 292.dp)
        val cardWidthPx = with(density) { cardWidthDp.toPx() }
        val cardHeightPx = cardWidthPx * (970f / 800f)

        var hudOffsetX by remember { mutableFloatStateOf(-1f) }
        var hudOffsetY by remember { mutableFloatStateOf(-1f) }

        LaunchedEffect(screenWidthPx, screenHeightPx, topInsetPx, bottomInsetPx) {
            val minY = topInsetPx
            val maxY = (screenHeightPx - cardHeightPx - bottomInsetPx).coerceAtLeast(minY)
            if (hudOffsetX < 0f || hudOffsetY < 0f) {
                hudOffsetX = ((screenWidthPx - cardWidthPx) / 2f).coerceAtLeast(8f)
                hudOffsetY = ((screenHeightPx - cardHeightPx) / 2f).coerceIn(minY, maxY)
            } else {
                hudOffsetX = hudOffsetX.coerceIn(
                    8f,
                    (screenWidthPx - cardWidthPx - 8f).coerceAtLeast(8f)
                )
                hudOffsetY = hudOffsetY.coerceIn(minY, maxY)
            }
        }

        AnimatedVisibility(
            visible = state.isOpen && hudOffsetX >= 0f,
            enter = fadeIn(tween(260)) + scaleIn(initialScale = 0.68f, animationSpec = tween(320)),
            exit = fadeOut(tween(220)) + scaleOut(targetScale = 0.52f, animationSpec = tween(220)),
            modifier = Modifier
                .offset { IntOffset(hudOffsetX.roundToInt(), hudOffsetY.roundToInt()) }
                .pointerInput(screenWidthPx, screenHeightPx, topInsetPx, bottomInsetPx) {
                    detectDragGestures { change, dragAmount ->
                        change.consume()
                        val minY = topInsetPx
                        val maxY = (screenHeightPx - cardHeightPx - bottomInsetPx).coerceAtLeast(minY)
                        hudOffsetX = (hudOffsetX + dragAmount.x).coerceIn(
                            8f,
                            (screenWidthPx - cardWidthPx - 8f).coerceAtLeast(8f)
                        )
                        hudOffsetY = (hudOffsetY + dragAmount.y).coerceIn(minY, maxY)
                    }
                }
        ) {
            DragonHudCard(
                cardWidthDp = cardWidthDp,
                displayedPeriod = state.displayedPeriod,
                displayedNumber = state.displayedNumber,
                isCharging = state.isCharging,
                revealKey = state.revealKey,
                onGenerate = { vm.triggerGenerate() },
                onClose = { vm.closeHud() }
            )
        }

        // 5. Draggable Floating Mascot Orb when minimized
        val orbSizePx = with(density) { 56.dp.toPx() }
        var orbOffsetX by remember { mutableFloatStateOf(-1f) }
        var orbOffsetY by remember { mutableFloatStateOf(-1f) }

        LaunchedEffect(screenWidthPx, screenHeightPx, topInsetPx, bottomInsetPx) {
            val minY = topInsetPx
            val maxY = (screenHeightPx - orbSizePx - bottomInsetPx - 12f).coerceAtLeast(minY)
            if (orbOffsetX < 0f || orbOffsetY < 0f) {
                orbOffsetX = (screenWidthPx - orbSizePx - 16f).coerceAtLeast(8f)
                orbOffsetY = maxY
            } else {
                orbOffsetX = orbOffsetX.coerceIn(
                    8f,
                    (screenWidthPx - orbSizePx - 8f).coerceAtLeast(8f)
                )
                orbOffsetY = orbOffsetY.coerceIn(minY, maxY)
            }
        }

        AnimatedVisibility(
            visible = !state.isOpen && orbOffsetX >= 0f,
            enter = fadeIn(tween(220)) + scaleIn(initialScale = 0.6f, animationSpec = tween(260)),
            exit = fadeOut(tween(180)) + scaleOut(targetScale = 0.6f, animationSpec = tween(180)),
            modifier = Modifier
                .offset { IntOffset(orbOffsetX.roundToInt(), orbOffsetY.roundToInt()) }
                .pointerInput(screenWidthPx, screenHeightPx, topInsetPx, bottomInsetPx) {
                    detectDragGestures { change, dragAmount ->
                        change.consume()
                        val minY = topInsetPx
                        val maxY = (screenHeightPx - orbSizePx - bottomInsetPx).coerceAtLeast(minY)
                        orbOffsetX = (orbOffsetX + dragAmount.x).coerceIn(
                            8f,
                            (screenWidthPx - orbSizePx - 8f).coerceAtLeast(8f)
                        )
                        orbOffsetY = (orbOffsetY + dragAmount.y).coerceIn(minY, maxY)
                    }
                }
        ) {
            DraggableReopenOrb(
                displayedNumber = state.displayedNumber,
                onClick = { vm.reopenHud() }
            )
        }
    }
}

@Composable
private fun AtmosphericBubblesOverlay() {
    val bubbles = remember {
        List(24) {
            FloatingBubble(
                xRatio = Random.nextFloat(),
                yRatio = Random.nextFloat(),
                radius = Random.nextFloat() * 8f + 4f,
                speed = Random.nextFloat() * 0.0022f + 0.0011f,
                phase = Random.nextFloat() * 6.28f
            )
        }
    }
    val sparks = remember {
        List(26) {
            AmbientSpark(
                xRatio = Random.nextFloat(),
                yRatio = Random.nextFloat(),
                vxRatio = (Random.nextFloat() - 0.5f) * 0.0014f,
                vyRatio = -Random.nextFloat() * 0.0012f - 0.0004f,
                radius = Random.nextFloat() * 2.8f + 1.6f,
                phase = Random.nextFloat() * 6.28f
            )
        }
    }
    val pings = remember { mutableStateListOf<SonarPing>() }
    var tick by remember { mutableFloatStateOf(0f) }

    LaunchedEffect(Unit) {
        var nextPingCountdown = 18
        while (true) {
            delay(32L)
            tick += 0.08f
            bubbles.forEach { b ->
                b.yRatio -= b.speed
                if (b.yRatio < -0.05f) {
                    b.yRatio = 1.05f
                    b.xRatio = Random.nextFloat()
                }
            }
            sparks.forEach { s ->
                s.xRatio += s.vxRatio
                s.yRatio += s.vyRatio
                if (s.yRatio < -0.03f) s.yRatio = 1.03f
                if (s.xRatio < -0.03f) s.xRatio = 1.03f
                if (s.xRatio > 1.03f) s.xRatio = -0.03f
            }
            if (--nextPingCountdown <= 0) {
                pings.add(SonarPing(Random.nextFloat(), Random.nextFloat(), 4f, 0.7f))
                nextPingCountdown = Random.nextInt(40, 95)
            }
            val iter = pings.listIterator()
            while (iter.hasNext()) {
                val p = iter.next()
                p.radius += 2.2f
                p.alpha -= 0.016f
                if (p.alpha <= 0.02f) {
                    iter.remove()
                }
            }
        }
    }

    Canvas(modifier = Modifier.fillMaxSize()) {
        drawRect(
            brush = Brush.radialGradient(
                colors = listOf(Color.Transparent, Color(0x8009070A)),
                center = Offset(size.width / 2f, size.height / 2f),
                radius = size.maxDimension * 0.72f
            )
        )
        bubbles.forEach { b ->
            val cx = (b.xRatio * size.width) + sin(tick + b.phase) * 14f
            val cy = b.yRatio * size.height
            drawCircle(
                color = Color(0x28FF74B8),
                radius = b.radius,
                center = Offset(cx, cy)
            )
            drawCircle(
                color = Color(0x88FF9ED0),
                radius = b.radius,
                center = Offset(cx, cy),
                style = Stroke(width = 1.2f)
            )
        }
        sparks.forEach { s ->
            val pulse = 0.45f + 0.55f * (0.5f + 0.5f * sin(tick * 1.3f + s.phase))
            drawCircle(
                color = Color(0xFFFFB8DC).copy(alpha = pulse * 0.65f),
                radius = s.radius,
                center = Offset(s.xRatio * size.width, s.yRatio * size.height)
            )
        }
        pings.forEach { p ->
            drawCircle(
                color = Color(0xFFFFB8DC).copy(alpha = p.alpha.coerceIn(0f, 1f)),
                radius = p.radius,
                center = Offset(p.xRatio * size.width, p.yRatio * size.height),
                style = Stroke(width = 1.6f)
            )
        }
    }
}

@Composable
private fun DragonHudCard(
    cardWidthDp: Dp,
    displayedPeriod: String,
    displayedNumber: Int?,
    isCharging: Boolean,
    revealKey: Int,
    onGenerate: () -> Unit,
    onClose: () -> Unit
) {
    val infinite = rememberInfiniteTransition(label = "hudFloat")
    val floatY by infinite.animateFloat(
        initialValue = 0f,
        targetValue = -5f,
        animationSpec = infiniteRepeatable(
            animation = tween(2750),
            repeatMode = RepeatMode.Reverse
        ),
        label = "floatY"
    )
    val ringRotation by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(if (isCharging) 420 else 1850, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "ringSpin"
    )
    val tunnelProgress by infinite.animateFloat(
        initialValue = 1.55f,
        targetValue = 0.14f,
        animationSpec = infiniteRepeatable(
            animation = tween(if (isCharging) 1100 else 3600, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "tunnelIn"
    )

    val shockProgress = remember { Animatable(0f) }
    LaunchedEffect(revealKey) {
        if (revealKey > 0) {
            shockProgress.snapTo(0.05f)
            shockProgress.animateTo(1f, animationSpec = tween(720))
        }
    }

    Box(
        modifier = Modifier
            .width(cardWidthDp)
            .aspectRatio(800f / 970f)
            .offset(y = floatY.dp)
    ) {
        // Inner aperture HUD controls (placed neatly inside the dragon's open center window)
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(
                    start = cardWidthDp * 0.225f,
                    end = cardWidthDp * 0.215f,
                    top = cardWidthDp * (970f / 800f) * 0.185f,
                    bottom = cardWidthDp * (970f / 800f) * 0.165f
                ),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // Compact Upper-Left Period Tag
            val shortPeriod = if (displayedPeriod.length >= 4) displayedPeriod.takeLast(4) else "READY…"
            Row(
                modifier = Modifier
                    .align(Alignment.Start)
                    .clip(RoundedCornerShape(6.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(Color(0xB82D1024), Color(0x9E5F1D46))
                        )
                    )
                    .border(1.dp, Color(0xA6F7B3D5), RoundedCornerShape(6.dp))
                    .padding(horizontal = 6.dp, vertical = 2.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = "PERIOD",
                    fontSize = 6.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = 0.8.sp,
                    color = Color(0xFFFFD6E9)
                )
                Text(
                    text = shortPeriod,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.ExtraBold,
                    fontFamily = FontFamily.Monospace,
                    color = Color(0xFFFFF8F2)
                )
            }

            // Lighter, Smaller Center Signal Box with Portal Reactor FX
            Box(
                modifier = Modifier
                    .fillMaxWidth(0.84f)
                    .height(88.dp)
                    .clip(RoundedCornerShape(13.dp))
                    .background(
                        Brush.radialGradient(
                            listOf(
                                Color(0x2EFFA8D7),
                                Color(0x57260F20),
                                Color(0x85100710)
                            )
                        )
                    )
                    .border(1.dp, Color(0x73FFCCE9), RoundedCornerShape(13.dp)),
                contentAlignment = Alignment.Center
            ) {
                // Corner HUD Brackets + Tunnel + Shockwave Rings + Inward Charge Particles
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val pad = 5.dp.toPx()
                    val len = 9.dp.toPx()
                    val strokeW = 1.5.dp.toPx()
                    val tickColor = Color(0xD9FFE0F0)

                    // Top-left
                    drawLine(tickColor, Offset(pad, pad), Offset(pad + len, pad), strokeW)
                    drawLine(tickColor, Offset(pad, pad), Offset(pad, pad + len), strokeW)
                    // Top-right
                    drawLine(tickColor, Offset(size.width - pad, pad), Offset(size.width - pad - len, pad), strokeW)
                    drawLine(tickColor, Offset(size.width - pad, pad), Offset(size.width - pad, pad + len), strokeW)
                    // Bottom-left
                    drawLine(tickColor, Offset(pad, size.height - pad), Offset(pad + len, size.height - pad), strokeW)
                    drawLine(tickColor, Offset(pad, size.height - pad), Offset(pad, size.height - pad - len), strokeW)
                    // Bottom-right
                    drawLine(tickColor, Offset(size.width - pad, size.height - pad), Offset(size.width - pad - len, size.height - pad), strokeW)
                    drawLine(tickColor, Offset(size.width - pad, size.height - pad), Offset(size.width - pad, size.height - pad - len), strokeW)

                    val center = Offset(size.width / 2f, size.height / 2f)
                    val baseR = 30.dp.toPx()

                    // Shrinking tunnel rings
                    val t1Alpha = (1f - kotlin.math.abs(tunnelProgress - 0.85f)).coerceIn(0f, 0.55f)
                    drawCircle(
                        color = Color(0xFFFF98D1).copy(alpha = t1Alpha),
                        radius = baseR * tunnelProgress,
                        center = center,
                        style = Stroke(width = 1.2.dp.toPx())
                    )

                    // Inward charging particles
                    if (isCharging) {
                        for (i in 0 until 12) {
                            val angle = (i / 12f) * (Math.PI * 2.0) + (ringRotation * 0.04)
                            val dist = baseR * (1.25f - (ringRotation % 180f) / 180f * 0.9f)
                            drawCircle(
                                color = Color(0xFFFFB8DC).copy(alpha = 0.85f),
                                radius = 2.4.dp.toPx(),
                                center = Offset(
                                    center.x + (cos(angle) * dist).toFloat(),
                                    center.y + (sin(angle) * dist).toFloat()
                                )
                            )
                        }
                    }

                    // Expanding reveal shockwave rings
                    if (shockProgress.value in 0.05f..0.99f) {
                        val sp = shockProgress.value
                        drawCircle(
                            color = Color.White.copy(alpha = (1f - sp) * 0.85f),
                            radius = baseR * (0.4f + sp * 1.4f),
                            center = center,
                            style = Stroke(width = 2.dp.toPx())
                        )
                        drawCircle(
                            color = Color(0xFFFF86CA).copy(alpha = (1f - sp) * 0.7f),
                            radius = baseR * (0.25f + sp * 1.75f),
                            center = center,
                            style = Stroke(width = 1.6.dp.toPx())
                        )
                    }
                }

                // Rotating Rose Portal Ring
                Canvas(
                    modifier = Modifier
                        .size(66.dp)
                        .rotate(ringRotation)
                        .scale(if (isCharging) 1.09f else 1f)
                ) {
                    drawArc(
                        brush = Brush.sweepGradient(
                            listOf(Color.Transparent, Color(0xCCFF86CA), Color.White)
                        ),
                        startAngle = 0f,
                        sweepAngle = 140f,
                        useCenter = false,
                        style = Stroke(width = 2.2.dp.toPx(), cap = StrokeCap.Round)
                    )
                }

                // Result Ball or Idle Orb
                SignalBallGraphic(digit = displayedNumber, revealKey = revealKey)
            }

            // Compact Lower Action Dock
            Row(
                modifier = Modifier.fillMaxWidth(0.9f),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Button(
                    onClick = onGenerate,
                    enabled = !isCharging,
                    contentPadding = PaddingValues(0.dp),
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color.Transparent,
                        disabledContainerColor = Color.Transparent
                    ),
                    modifier = Modifier
                        .weight(1f)
                        .height(30.dp)
                        .clip(CircleShape)
                        .background(
                            if (isCharging) {
                                Brush.verticalGradient(listOf(Color(0xFF52183A), Color(0xFF24091A)))
                            } else {
                                Brush.linearGradient(
                                    listOf(Color(0xFFFFD7EC), Color(0xFFF14E9B), Color(0xFF871C58))
                                )
                            }
                        )
                        .border(1.dp, Color(0xE6FFE5F2), CircleShape)
                ) {
                    Text(
                        text = when {
                            isCharging -> "✦ ..."
                            displayedNumber == null -> "✦ START »"
                            else -> "› NEXT »"
                        },
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Black,
                        color = Color.White,
                        maxLines = 1
                    )
                }

                Button(
                    onClick = onClose,
                    contentPadding = PaddingValues(0.dp),
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent),
                    modifier = Modifier
                        .weight(1f)
                        .height(30.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.linearGradient(listOf(Color(0xFF48203B), Color(0xFF170A19)))
                        )
                        .border(1.dp, Color(0xD9E8A5CC), CircleShape)
                ) {
                    Text(
                        text = "× CLOSE",
                        fontSize = 8.5.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFFFFF2F8),
                        maxLines = 1
                    )
                }
            }
        }

        // Rose Quartz Dragon Frame Overlay (non-clickable artwork layer)
        Image(
            painter = painterResource(id = R.drawable.rose_dragon),
            contentDescription = "Rose Quartz Dragon frame",
            contentScale = ContentScale.Fit,
            modifier = Modifier.fillMaxSize()
        )
    }
}

@Composable
private fun SignalBallGraphic(digit: Int?, revealKey: Int) {
    val isGreen = digit != null && digit in listOf(1, 3, 7, 9)
    val isViolet = digit != null && digit in listOf(0, 5)
    val digitColor = when {
        digit == null -> Color(0xFFFFF7FB)
        isGreen -> Color(0xFF25BD7B)
        isViolet -> Color(0xFFAE46DB)
        else -> Color(0xFFFF4C61)
    }

    val scaleAnim = remember { Animatable(1f) }
    LaunchedEffect(revealKey) {
        if (revealKey > 0) {
            scaleAnim.snapTo(0.22f)
            scaleAnim.animateTo(
                targetValue = 1f,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioMediumBouncy,
                    stiffness = Spring.StiffnessMediumLow
                )
            )
        }
    }

    if (digit != null) {
        // Glossy Rose Quartz Shell + Pearl Face matching ball_0.svg – ball_9.svg
        Box(
            modifier = Modifier
                .size(50.dp)
                .scale(scaleAnim.value)
                .clip(CircleShape)
                .background(
                    Brush.radialGradient(
                        colors = listOf(
                            Color.White,
                            Color(0xFFFFF1F8),
                            Color(0xFFFF77AD),
                            Color(0xFFB21862)
                        )
                    )
                )
                .border(1.5.dp, Color(0xFFFFE0F0), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            // Top glossy rim highlight
            Canvas(modifier = Modifier.fillMaxSize()) {
                drawOval(
                    color = Color.White.copy(alpha = 0.72f),
                    topLeft = Offset(size.width * 0.28f, size.height * 0.05f),
                    size = Size(size.width * 0.44f, size.height * 0.14f)
                )
            }
            // Inner pearl face
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(CircleShape)
                    .background(
                        Brush.radialGradient(
                            colors = listOf(Color.White, Color(0xFFF7F8FB), Color(0xFFD5D8E0))
                        )
                    )
                    .border(1.2.dp, Color.White, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = digit.toString(),
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Black,
                    color = digitColor
                )
            }
        }
    } else {
        // Idle Rose Quartz ₹ Orb
        Box(
            modifier = Modifier
                .size(44.dp)
                .clip(CircleShape)
                .background(
                    Brush.radialGradient(
                        colors = listOf(
                            Color(0xFFFFC6E4),
                            Color(0xFFBE2672),
                            Color(0xFF380C26)
                        )
                    )
                )
                .border(1.2.dp, Color(0xBFFFD6EA), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "₹",
                fontSize = 22.sp,
                fontWeight = FontWeight.Black,
                color = Color(0xFFFFF7FB)
            )
        }
    }
}

@Composable
private fun DraggableReopenOrb(
    displayedNumber: Int?,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    val infinite = rememberInfiniteTransition(label = "orbSpin")
    val spin by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(1800, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "spin"
    )
    val bob by infinite.animateFloat(
        initialValue = 0f,
        targetValue = -4f,
        animationSpec = infiniteRepeatable(
            animation = tween(1500),
            repeatMode = RepeatMode.Reverse
        ),
        label = "bob"
    )

    Box(
        modifier = modifier
            .size(56.dp)
            .offset(y = bob.dp)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .rotate(spin)
        ) {
            drawCircle(
                brush = Brush.sweepGradient(
                    listOf(
                        Color.Transparent,
                        Color(0xFFFF5CA8),
                        Color(0xFFFFB8DC),
                        Color(0xFFFFF0F8),
                        Color.Transparent
                    )
                ),
                style = Stroke(width = 3.dp.toPx())
            )
        }

        Image(
            painter = painterResource(id = R.drawable.mascot),
            contentDescription = "NEXO Rose Signal Mascot",
            contentScale = ContentScale.Crop,
            modifier = Modifier
                .size(44.dp)
                .clip(CircleShape)
                .border(2.dp, Color(0xE6FFE0F0), CircleShape)
        )

        Box(
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .size(20.dp)
                .clip(CircleShape)
                .background(Brush.linearGradient(listOf(Color(0xFFFF86CA), Color(0xFFC41C6C))))
                .border(1.5.dp, Color(0xFFFFF0F8), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = displayedNumber?.toString() ?: "₹",
                fontSize = 11.sp,
                fontWeight = FontWeight.Black,
                color = Color.White
            )
        }
    }
}
