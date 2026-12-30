// Gera public/curriculo.pdf a partir de curriculo/curriculo.html, em uma página A4.
// Uso, na raiz do projeto: swift curriculo/gerar.swift
import AppKit
import PDFKit
import WebKit

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let output = root.appendingPathComponent("public/curriculo.pdf")
// A4 em pixels de CSS; o PDF usa pontos.
let page = CGRect(x: 0, y: 0, width: 794, height: 1123)
let scale = 595.28 / page.width

func stop(_ message: String) -> Never { print(message); exit(1) }

final class Printer: NSObject, WKNavigationDelegate {
  let view = WKWebView(frame: page)

  func start() {
    view.navigationDelegate = self
    view.loadFileURL(root.appendingPathComponent("curriculo/curriculo.html"), allowingReadAccessTo: root)
  }

  func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
    let measure = """
      await document.fonts.ready
      const links = [...document.links].map((a) => { const r = a.getBoundingClientRect(); return [a.href, r.x, r.y, r.width, r.height] })
      const end = document.body.lastElementChild.getBoundingClientRect().bottom
      return { links, end, font: document.fonts.check('12px "Mona Sans"') && [...document.fonts].every((f) => f.status === 'loaded') }
      """
    view.callAsyncJavaScript(measure, arguments: [:], in: nil, in: .page) { result in
      guard case .success(let value) = result, let info = value as? [String: Any], let links = info["links"] as? [[Any]] else { stop("Não consegui ler a página.") }
      let end = info["end"] as! Double
      print("conteúdo até \(Int(end)) de \(Int(page.height)), fonte carregada: \(info["font"]!)")
      if end > page.height - 30 { stop("Passou de uma página.") }
      let options = WKPDFConfiguration()
      options.rect = page
      view.createPDF(configuration: options) { self.save(try! $0.get(), links) }
    }
  }

  func save(_ data: Data, _ links: [[Any]]) {
    let source = CGPDFDocument(CGDataProvider(data: data as CFData)!)!.page(at: 1)!
    let result = NSMutableData()
    var box = CGRect(x: 0, y: 0, width: page.width * scale, height: page.height * scale)
    let context = CGContext(consumer: CGDataConsumer(data: result)!, mediaBox: &box, nil)!
    context.beginPDFPage(nil)
    context.scaleBy(x: scale, y: scale)
    context.drawPDFPage(source)
    context.endPDFPage()
    context.closePDF()

    let document = PDFDocument(data: result as Data)!
    for link in links {
      let n = link.dropFirst().map { ($0 as! NSNumber).doubleValue * scale }
      let area = CGRect(x: n[0], y: box.height - n[1] - n[3], width: n[2], height: n[3])
      let annotation = PDFAnnotation(bounds: area, forType: .link, withProperties: nil)
      annotation.url = URL(string: link[0] as! String)
      document.page(at: 0)!.addAnnotation(annotation)
    }
    document.documentAttributes = [
      PDFDocumentAttribute.titleAttribute: "Renato Kenji Sugaki, currículo",
      PDFDocumentAttribute.authorAttribute: "Renato Kenji Sugaki",
    ]
    if !document.write(to: output) { stop("Não consegui salvar o PDF.") }
    print("páginas: \(document.pageCount), links: \(links.count)")
    exit(0)
  }
}

NSApplication.shared.setActivationPolicy(.prohibited)
let printer = Printer()
printer.start()
DispatchQueue.main.asyncAfter(deadline: .now() + 25) { stop("Demorou demais.") }
NSApplication.shared.run()
