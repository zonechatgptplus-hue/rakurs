// «Ракурс» для iPhone и iPad: игра целиком лежит внутри приложения и работает без интернета.
import UIKit
import WebKit

// Отдаём файлы игры по своему адресу: у него постоянное хранилище, поэтому звёзды и монеты не теряются
final class Files: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url,
              let file = Bundle.main.url(forResource: "index", withExtension: "html"),
              let data = try? Data(contentsOf: file),
              url.path == "/index.html",
              let answer = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                           headerFields: ["Content-Type": "text/html; charset=utf-8", "Content-Length": "\(data.count)"])
        else { task.didFailWithError(URLError(.fileDoesNotExist)); return }
        task.didReceive(answer); task.didReceive(data); task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

final class Game: UIViewController, WKNavigationDelegate {
    private let orange = UIColor(red: 1, green: 0.29, blue: 0.11, alpha: 1)
    private var web: WKWebView!
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = orange
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Files(), forURLScheme: "rakurs")
        c.mediaTypesRequiringUserActionForPlayback = []
        c.allowsInlineMediaPlayback = true
        web = WKWebView(frame: view.bounds, configuration: c)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = orange
        web.scrollView.backgroundColor = orange
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.scrollView.isScrollEnabled = false
        web.allowsLinkPreview = false
        view.addSubview(web)
        open()
    }
    private func open() { web.load(URLRequest(url: URL(string: "rakurs://game/index.html")!)) }
    // если система выгрузила страницу из памяти, открываем заново
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { open() }
}

@UIApplicationMain
final class App: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = Game()
        window?.makeKeyAndVisible()
        return true
    }
}
