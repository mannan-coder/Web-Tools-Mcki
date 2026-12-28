export const articles = [
  {
    "slug": "debug-json",
    "title": "Diagnose malformed JSON and unexpected API responses",
    "category": "Development",
    "intro": "A repeatable workflow for diagnosing malformed API payloads.",
    "sections": [
      [
        "Start with a minimal sample",
        "Replace customer names, tokens and identifiers with fictional values. Preserve the nesting and data types that reproduce the error. Format the sample and fix syntax before investigating application behavior."
      ],
      [
        "Separate syntax from structure",
        "Valid JSON can still violate an API contract. Compare required properties, null values and array shapes with the documented schema. Use JSONPath to isolate the relevant branch instead of copying an entire response."
      ],
      [
        "Verify the fix",
        "Compare the corrected payload with the original synthetic sample. Run the API test in a controlled environment; a formatter cannot verify business rules or authorization."
      ],
      [
        "Worked example",
        "Compare {\"id\":\"0012\",\"active\":true} with {\"id\":12,\"active\":\"true\"}. Both are syntactically valid JSON, but the identifier and Boolean have changed type. A JSON diff can reveal the changes; a schema with explicit string and Boolean constraints can detect these type changes when validated."
      ],
      [
        "Check the failing boundary",
        "If a response contains an array where your client expects an object, formatting will not fix the mismatch. Inspect the HTTP status and content type first: an HTML error page can be mistaken for malformed JSON. Preserve a small fictional fixture and compare it with the documented contract."
      ],
      [
        "Diagnose a failed response systematically",
        "For a request expected to return JSON, test an empty body, a 204 response and an HTML error document separately. A 204 response should not be parsed as JSON. A successful parse does not establish that the HTTP request succeeded. Record the status, media type and sanitized payload independently before deciding whether the fault belongs to the transport, parser or application contract."
      ],
      [
        "Begin with the symptom, not the formatter",
        "Imagine you maintain a small order management application. Yesterday the order screen loaded correctly, but today it reports that the response cannot be parsed. The natural reaction is to paste the response into a formatter and repair whatever looks wrong. That can help you understand the problem, but it does not necessarily repair the application. The server may have returned a login page, an empty response or an error document instead of the order data. Start by identifying what the client expected and what it actually received. Write down the request method, the expected response status and the expected shape of the data. Keep the investigation in a test environment whenever possible. A clear description of the failure makes it easier to decide whether you need a parser, a schema check or a change to the server."
      ],
      [
        "Read the response metadata first",
        "Open the network panel in your browser's developer tools and locate the request associated with the failing screen. Examine the status code and the Content-Type header before looking at the body. A response marked application/json is a useful indication of the intended format, but the header alone does not guarantee valid JSON. Conversely, an HTML error document may explain why the parser complains about an unexpected opening angle bracket. A redirect to a sign-in page can produce a similar symptom. If the server returns 204 No Content, the client should handle the absence of a body instead of blindly parsing it. Record these observations separately. Do not assume that a successful HTTP status guarantees that the application operation succeeded, or that an error status necessarily means the body is unusable. Some APIs deliberately return structured error objects."
      ],
      [
        "Create a safe fixture for the JSON Formatter",
        "Copy only the smallest portion of the response needed to reproduce the problem. Replace access tokens, email addresses, account identifiers and other confidential values with invented examples. Keep the original data types intact: replacing a number with a string can accidentally hide the very defect you are investigating. Open the JSON Formatter and Validator from the related tools section and paste the fixture into the input editor. Format the document and inspect the result. If parsing fails, look around the reported location for missing commas, unclosed strings, unmatched braces or trailing commas. Standard JSON requires double quotes around property names and string values. JavaScript object literal syntax is not automatically valid JSON. Once the fixture parses, return to the application code and find the component that produced the invalid document. Correcting a copied sample is a diagnostic exercise, not a deployment fix."
      ],
      [
        "Inspect nested data with JSONPath",
        "Large responses often contain several levels of objects and arrays. Reading every property manually makes it easy to miss the relevant value. Suppose a response contains an orders array and each order has an id and a status. A JSONPath expression such as $.orders[*].status selects the status values in implementations that support that syntax. Use the JSONPath tool linked below to experiment with a fictional response. Begin with a simple path and expand it only after confirming the intermediate result. An empty result may indicate that a property is missing, that the array is empty or that the expression does not match the structure. It does not necessarily indicate a broken API. JSONPath implementations can differ in their supported expressions, so verify the expression in the library your application actually uses before relying on it in production."
      ],
      [
        "Compare a successful response with a failing one",
        "A useful comparison starts with two fixtures representing the same kind of request. Avoid comparing unrelated records, because ordinary differences in identifiers and timestamps can obscure the structural change. Use the JSON Diff tool to compare the expected fixture with the failing fixture. Pay particular attention to fields that disappeared, values that changed type and arrays that became objects. For example, an order identifier of \"00042\" is not interchangeable with the number 42 if leading zeros are meaningful. A missing field is also different from a field explicitly set to null. Discuss each important difference with the owner of the API contract rather than automatically treating every difference as an error. Some fields are optional and some values are expected to vary. A diff helps locate changes; it does not decide which changes are permitted."
      ],
      [
        "Turn the investigation into a contract test",
        "Once you understand the expected shape, document it in a schema or an equivalent test. The JSON Schema Generator can provide a starting point from a representative fixture, but an inferred schema cannot know every business rule. Review which properties must be present, whether null is allowed, which values are numbers and which are identifiers represented as strings. Decide whether additional properties are permitted. Test the contract against both a valid fixture and deliberately invalid examples. Include an empty array, a missing required field and a field with the wrong type where those cases are relevant. Run these tests using the same schema dialect and validation library as the receiving application. A test that merely confirms a document can be parsed will not catch many compatibility problems. Keep the contract close to the application tests so changes can be reviewed before release."
      ],
      [
        "Frequently asked questions",
        "Why does valid JSON still cause an application error? Syntax validation checks the representation, not the application's requirements. A client may require a particular property or reject a value that is perfectly legal JSON. Can a formatter recover a truncated response? It may help locate the incomplete structure, but it cannot reconstruct missing information reliably. Investigate why the response was truncated. Should I remove null values before sending data? Only when the receiving contract explicitly permits that transformation. Null and absence can have different meanings. Is it safe to paste a production response into an online utility? Prefer a synthetic fixture and follow your organization's data handling rules. Even when a utility processes input locally, browser extensions and the surrounding environment may introduce risks. Does property order matter? JSON objects are generally treated as unordered collections, whereas array order is significant. Check any special canonicalization or signing requirements separately."
      ],
      [
        "Finish with a reproducible verification",
        "Before closing the issue, repeat the original failing request in a controlled environment and verify both the response metadata and the application behavior. Confirm that the corrected response parses, satisfies the intended contract and produces the expected screen or downstream operation. Test the relevant error responses too, because a client that handles successful responses correctly may still crash when the server returns an error. Save the sanitized fixture and the regression test with the project rather than depending on a manually corrected example. The goal is not merely to make a formatter display a green success message. It is to establish that the server and client agree on the representation, the meaning of the fields and the handling of failures. That distinction makes future API changes easier to diagnose and safer to release."
      ],
      [
        "Check numeric precision across runtimes",
        "A valid JSON number is not necessarily represented exactly by every consumer. JavaScript numbers cannot distinguish every integer above 9,007,199,254,740,991. For example, an API returning a database identifier as 9007199254740993 may lose precision when parsed by a JavaScript client. If the contract permits it, serialize identifiers as strings and compare them without converting them to numbers. Financial decimals may likewise require decimal arithmetic rather than binary floating point. Test the original response text as well as the parsed object, because formatting an already parsed value cannot recover digits lost during parsing. Record the expected representation in the schema and add a fixture containing a boundary value."
      ],
      [
        "Distinguish missing properties from explicit nulls",
        "An absent property and a property set to null can have different meanings in an update API. For example, omitting a telephone number may preserve the existing value, whereas sending null may clear it. Check the endpoint contract before removing empty fields during cleanup. Include both cases in automated tests, and verify the stored result rather than relying solely on a successful HTTP response."
      ]
    ],
    "tools": [
      "json-formatter",
      "jsonpath",
      "json-diff",
      "json-schema-generator"
    ]
  },
  {
    "slug": "prepare-images",
    "title": "Choose image formats, dimensions and compression",
    "category": "Creative",
    "intro": "A photograph that looks excellent on your phone can become a slow, awkward banner on a website. Follow one image from its original dimensions to a finished web asset, learning when to crop, resize, convert and compress it using MCKI's image tools.",
    "sections": [
      [
        "Start with the image's job",
        "Imagine you are preparing a website for a small bakery. You have a photograph of a fresh loaf on a wooden counter, taken with a phone. You want to use it as a wide banner on the homepage, a square thumbnail in the product listing and a small image in a newsletter. The photograph is the same, but each destination has different requirements. Uploading the original everywhere may waste bandwidth, while shrinking it without considering the layout may cut off the subject or make the photograph look soft.\n\nBefore opening an editor, decide what the visitor needs to see. The banner should show the loaf and enough surrounding space for the composition to feel balanced. The thumbnail should make the product recognizable at a glance. The newsletter image should remain legible on a narrow screen. These decisions determine the crop and dimensions before you start thinking about compression. Keep the original file untouched so that you can return to it for another purpose."
      ],
      [
        "Inspect the original before changing it",
        "Open MCKI's Image Inspector using the related tools links below and select a non-sensitive sample photograph. Check the reported dimensions and file information. Imagine the photograph measures 3000 by 2000 pixels. That gives it a 3:2 aspect ratio, calculated by dividing both dimensions by 1000. It contains six million pixels, although its file size depends on its format, compression and visual complexity.\n\nA common mistake is to confuse the number of pixels with the number of bytes. Two photographs with identical dimensions can have very different file sizes. A photograph of a plain wall may compress more efficiently than a photograph of a busy market. The inspector gives you a starting point for comparing exports, rather than forcing you to guess from a filename. Record the original dimensions and file size so you can judge the effect of later changes. Do not assume that inspecting a file removes its metadata or changes its contents."
      ],
      [
        "Worked example",
        "Suppose the bakery homepage needs a banner measuring 1200 by 600 pixels. Its aspect ratio is 2:1, which differs from the original photograph's 3:2 ratio. If you simply force the original into those dimensions, the loaf may appear stretched. Instead, crop the photograph to the correct proportions and then resize the result.\n\nA 3000-pixel-wide crop at a 2:1 ratio must be 1500 pixels high. If the original lacks sufficient pixels in either dimension, choose a smaller crop or explicitly accept resampling. Starting with a 3000 by 2000 photograph, that means removing 500 pixels of height in total. A centered crop would remove 250 pixels from the top and another 250 from the bottom. Use MCKI's Image Cropper to select the region, adjusting the position if the subject sits near an edge. The mathematical center is not always the best visual center.\n\nNext, resize the selected region to the required 1200 by 600 dimensions using the image tools or image workspace. The resulting image has 720,000 pixels, compared with six million in the original. That is an 88 percent reduction in pixel count, not a promise of an equivalent reduction in file size. Inspect the composition at its intended display size before moving to format selection."
      ],
      [
        "Choose a format that fits the content",
        "Now consider how the browser will receive the banner. JPEG is a familiar option for photographs and supports adjustable lossy compression. PNG preserves transparency and uses lossless compression, making it useful for many diagrams and logos. WebP supports both lossy and lossless compression as well as transparency. No format is guaranteed to produce the smallest acceptable file for every image.\n\nUse MCKI's Image Converter to produce comparable exports from the same cropped source. Keep their dimensions identical so the comparison is meaningful. A smaller image may look acceptable at normal viewing size even if differences become visible under extreme magnification. For a photograph, examine textures and smooth gradients. For a graphic with text, examine thin strokes and sharp edges.\n\nIf you need a transparent logo rather than a photograph, test the result against both light and dark backgrounds. JPEG cannot retain transparent pixels, so it is usually unsuitable when the background must remain visible. Choosing a format is about preserving the properties your design needs, not merely choosing the newest file extension."
      ],
      [
        "Compress and compare the actual result",
        "Open the Image Compressor with a copy of the cropped image. Start with a moderate quality setting where the selected format supports one, export the result and compare it with the original crop. If the result is still larger than your target, try a lower quality setting. Inspect the loaf's crust, the grain of the wooden counter and any text in the photograph. Stop reducing quality when the visual damage becomes unacceptable.\n\nFor an illustrative comparison, suppose the cropped export is 900 KB and a compressed version is 270 KB. The reduction is (900 minus 270) divided by 900, multiplied by 100, which equals 70 percent. These are example values, not measured MCKI benchmark results. Your own file may behave differently.\n\nThis is where a connected workflow helps: you can use the inspector to establish a baseline, the cropper to fix composition, the converter to choose a suitable format and the compressor to adjust file size. Each operation solves a different problem. You do not need to repeatedly compress a previously compressed file; return to the clean cropped source when testing alternative settings."
      ],
      [
        "Prepare the other destinations",
        "Return to the original photograph to make the square thumbnail. A centered square crop from the 3000 by 2000 source retains a 2000 by 2000 region, removing 500 pixels from each horizontal edge. If the loaf sits toward the right, move the crop instead of blindly accepting the centered region. Resize the selected square to a dimension appropriate for the product listing, such as 800 by 800 pixels.\n\nFor the newsletter, check the layout's actual image width and the email platform's format support. A smaller JPEG may be a practical choice where compatibility matters. The image workspace can help prepare multiple assets and compare their exported sizes. Name each file according to its purpose, such as bakery-banner, bakery-thumbnail and bakery-newsletter, so you do not accidentally publish the wrong version.\n\nThe useful habit is to treat the original photograph as a reusable source rather than a file that must be overwritten whenever a new size is needed."
      ],
      [
        "Check the files before publishing",
        "Open every exported image independently. Confirm its dimensions, format, composition and file size. Look for unexpected background colors, blurry text, clipped subjects and compression artifacts. If the photograph may contain location information or other sensitive metadata, verify the exported file with an appropriate metadata inspection tool before sharing it. Do not assume every conversion automatically removes all metadata.\n\nFor website delivery, also provide meaningful alternative text when the image communicates information. Specify image dimensions in the page layout where appropriate to help prevent layout shifts. Consider responsive image variants when visitors use screens of very different sizes. Compression alone cannot guarantee a fast website: caching, network conditions and the rest of the page also matter."
      ],
      [
        "Frequently asked questions",
        "Does resizing always reduce quality? Reducing dimensions discards pixels, but a properly resized image may still look excellent at its intended display size. Enlarging a small image cannot reliably recover missing detail.\n\nIs WebP always better than JPEG? No. Compare actual files and consider compatibility and visual requirements. Can I compress a logo without losing transparency? Choose a format that supports alpha transparency and inspect the exported result. What is the best compression percentage? There is no universal setting. Start with the destination's requirements and compare visible quality against actual file size.\n\nThe goal is to deliver an image that serves its purpose without unnecessary weight. MCKI's related tools let you practice each decision separately, while the image workspace helps organize repeated operations. Keep your original, compare your exports and choose the result that works for your audience."
      ],
      [
        "Build a responsive image set",
        "Consider a product photograph displayed at 360 CSS pixels on a phone and 720 CSS pixels on a desktop. A single 2400 pixel file may transfer unnecessary data to both devices. Export several widths, such as 480, 960 and 1440 pixels, from the original rather than repeatedly resizing a compressed derivative. In HTML, use srcset with width descriptors and a sizes attribute that reflects the actual layout. The browser can then select a candidate using the available display width and pixel density. Inspect the network panel at different viewport sizes to confirm which file was downloaded. Do not assume the smallest candidate is always selected, because browser caching and device characteristics influence the decision."
      ],
      [
        "Protect color and transparency during export",
        "A transparent logo exported to JPEG loses its alpha channel. Choose PNG or a suitable WebP variant when transparency is necessary, and preview the result against both light and dark backgrounds. For photographs intended for ordinary web display, an sRGB workflow is a useful starting point. Test images containing saturated colors and subtle gradients after conversion, since compression artifacts may appear differently across displays. Preserve a separate original with its useful metadata when the published copy must omit location information. Record the final dimensions, file size and format so future replacements can be evaluated against the same requirements."
      ],
      [
        "Verify image dimensions before replacement",
        "Before replacing a production image, compare its intrinsic dimensions with the largest rendered size at the intended device pixel ratio. Retain the original master and check that the optimized derivative still preserves important edges, text and transparency."
      ]
    ],
    "tools": [
      "image-cropper",
      "image-compressor",
      "image-converter",
      "image-inspector"
    ]
  },
  {
    "slug": "safe-pdf-workflow",
    "title": "Merge and organize PDF pages without losing document integrity",
    "category": "Documents",
    "intro": "When a submission portal accepts only one PDF, assembling several documents is more than a merging exercise. Learn how to plan the page order, select the correct pages, protect original records and verify the finished package before sending it.",
    "sections": [
      [
        "Start with the recipient's requirements",
        "Imagine you are applying for a training programme. The application instructions request a cover letter, a two-page resume and a copy of a qualification certificate, all in a single PDF. Your documents are currently stored in separate files. One file contains an extra blank page, another is a scan, and you are not certain whether the certificate has a digital signature. Simply merging everything might create a file that opens successfully but does not meet the submission requirements.\n\nRead the instructions before touching the documents. Check the permitted file format, maximum file size, required page order and whether originals or certified copies must be supplied separately. Some recipients insist on receiving digitally signed documents without modification. Others accept an assembled copy. If the instructions are unclear, ask the recipient rather than guessing. The purpose of a document package is to make the information easy to review while preserving the evidence the recipient actually needs."
      ],
      [
        "Prepare a working set of files",
        "Create a separate folder for the documents you intend to submit. Copy the originals into it and give the copies descriptive names, such as cover-letter, resume and certificate. Do not overwrite your original documents. If an operation removes a page or changes a form, you need a reliable way to return to the untouched version.\n\nOpen each PDF individually and check its page count. Look for blank pages, unreadable scans, cropped edges and unexpected attachments. Confirm that the documents belong to the correct person and application. For sensitive documents, consider whether you are permitted to process them on the device and in the browser you are using. MCKI's PDF assembly workspace is designed to process selected documents in the browser, but that does not eliminate risks from browser extensions, shared devices or other software. Follow the relevant privacy and document handling rules.\n\nIf a file requires a password, use only credentials you are authorized to use. Do not attempt to bypass restrictions imposed by the document owner."
      ],
      [
        "Worked example",
        "Suppose your cover letter has one page, your resume has two pages and a scanned attachment has four pages. The recipient needs only pages two and four of the attachment. Your intended package therefore contains five pages: one cover page, two resume pages and two selected attachment pages.\n\nWrite the intended order down before using the tools. The first output page should contain the cover letter. Pages two and three should contain the resume. Output page four should contain original attachment page two, and output page five should contain original attachment page four. Notice that the source page numbers and the output page numbers are different.\n\nUse the PDF Split tool if you need to create a separate copy of the required attachment pages. Alternatively, use the PDF Assembly Workspace to select the required pages directly where supported. Then arrange the files or page selections in the intended order and export the assembled document. A five-page result is an important initial check, but it is not proof that the correct five pages were selected. You still need to inspect their contents."
      ],
      [
        "Decide when to merge and when to split",
        "The PDF Merge tool is useful when you have complete documents that already appear in the correct internal order. For example, a cover letter and a two-page resume can be combined without first extracting individual pages. The PDF Split tool solves a different problem: it creates a new document containing selected pages from a larger source.\n\nA connected assembly workspace is useful when both operations are needed for the same submission. Instead of repeatedly downloading intermediate files, you can organize the source documents and choose the required pages in one workflow, subject to the workspace's supported operations and file limits. The benefit is fewer manual transfers and fewer opportunities to select an outdated intermediate copy.\n\nDo not assume that every PDF editor supports every kind of document. Password protection, unusual PDF structures, interactive forms and large scanned files can affect processing. If a tool reports that a document cannot be opened or exported, investigate the source file rather than treating an incomplete output as a successful submission."
      ],
      [
        "Understand what a signature actually protects",
        "The qualification certificate in our example introduces an important distinction. A visible handwritten signature or an image of a signature is not the same thing as a cryptographic digital signature. A certificate-based digital signature can bind signed document bytes to a signing key. Assess certificate trust, signature validity and any permitted subsequent changes separately.\n\nCopying pages from a digitally signed PDF into a newly assembled document generally does not preserve the original document's cryptographic signature as a valid signature over the new file. The visible signature appearance may still be present, which can make the resulting copy look authentic even though its verification status has changed.\n\nKeep the signed original separately and inspect its signature status in a suitable PDF viewer. If the recipient requires a verifiable signed original, submit it according to their instructions rather than reconstructing it. MCKI's signature-related utility should not be treated as a substitute for certificate-based signature validation. The distinction matters particularly for official records, contracts and qualification documents."
      ],
      [
        "Check readability and document size",
        "After assembling the package, open the exported PDF in a separate viewer. Review each page at a comfortable reading size. Scanned text should be readable, the page orientation should be correct and important content should not be clipped. If the source documents contain searchable text, check whether you can still select and search it in the result.\n\nSuppose the portal accepts files up to 5 MB and your assembled package is 6.4 MB. The file must be reduced by at least 1.4 MB, or approximately 22 percent of its current size. That calculation describes the required reduction, not a guaranteed compression result. A PDF containing photographs may offer different compression opportunities from a PDF containing mostly text.\n\nWhere possible, prepare appropriately sized scans before assembly. Avoid reducing image quality so far that certificate numbers, dates or small text become difficult to read. If you cannot meet the size limit without damaging essential content, ask the recipient whether another submission method is acceptable. A smaller unreadable document is not a successful outcome."
      ],
      [
        "Perform a final submission check",
        "Return to the five-page plan you created earlier. Open the exported file and verify that the first page is the cover letter, the next two pages are the resume and the final two pages are the intended attachment selections. Confirm that the file does not contain an unrelated record or a page that reveals information you did not intend to share.\n\nIf the source PDFs contained interactive form fields, bookmarks, annotations or embedded files, check those features separately. Page copying may not preserve all document-level structures or interactive behavior. Review any signature requirements again before sending the assembled copy.\n\nGive the final file a descriptive name that follows the recipient's instructions. Store it separately from the working copies. When uploading, check that you selected the verified final version rather than one of the intermediate exports. If the submission service provides a receipt or preview, review it and retain the confirmation when appropriate."
      ],
      [
        "Frequently asked questions",
        "Does merging PDFs reduce their file size? Not necessarily. Combining files and compressing their contents are different operations. Can I remove a blank page? Yes, if it is not required and you are working on a copy, but check whether it is part of an official document that must remain intact. Will merging preserve digital signatures? Do not assume so; verify the signed original and the recipient's requirements. Can I check a package by counting pages alone? No, because the wrong pages can still produce the expected total.\n\nThe most useful approach is to plan, assemble and verify. MCKI's merge and split tools support individual operations, while its PDF workspace helps connect those operations for a document package. The final decision about what to submit remains yours and should be guided by the recipient's requirements. Keep your originals and use the verified output for submission."
      ],
      [
        "Verify accessibility and searchable text",
        "A scanned PDF can look readable while containing no selectable text. Try searching for a known phrase and selecting a sentence. If the recipient requires searchable documents, use optical character recognition and review the result against the scan, especially names, dates and reference numbers. OCR alone does not create an accessible document: reading order, meaningful headings and alternative text may require separate remediation. Check the submission requirements before assuming a visually correct PDF is sufficient."
      ],
      [
        "Handle redaction and document properties",
        "Covering sensitive text with a black rectangle is not reliable redaction because the underlying text may remain selectable or extractable. Use a dedicated redaction feature that removes the underlying content, then inspect the exported copy by searching and copying text around the affected area. Review attachments, comments, form values and document metadata as well. Keep the unmodified original in a restricted location and share only the verified derivative. When a document is digitally signed, check whether modifications invalidate its signature and obtain a new signed version if the recipient requires one."
      ],
      [
        "Reconcile the exported page manifest",
        "For a repeatable acceptance test, keep a manifest of source filenames and expected page positions. Verify the exported document against that manifest in a separate viewer, including the transition between attachments and any intentionally omitted pages."
      ]
    ],
    "tools": [
      "pdf-merge",
      "pdf-split",
      "signature"
    ]
  },
  {
    "slug": "encoding-vs-encryption",
    "title": "Encoding, hashing and encryption are not the same",
    "category": "Security",
    "intro": "A value that looks unreadable is not necessarily protected. Follow a fictional application through three different data-handling tasks and learn when to use encoding, hashing or encryption, what MCKI's tools demonstrate, and where production security requires more than an online utility.",
    "sections": [
      [
        "Three problems that look deceptively similar",
        "Imagine you are building a small customer portal. Your application needs to send a text value through an interface that expects a particular representation. It also needs to check whether a downloaded file matches a trusted release, and it needs to store information that should not be readable by unauthorized people. All three tasks involve transforming data into something that may look unfamiliar. However, they have fundamentally different requirements.\n\nFor the first task, the receiver needs to recover the original value without possessing a secret. For the second, the receiver needs a reliable way to compare data against an expected fingerprint. For the third, access to the original information must depend on authorization and appropriate cryptographic keys. Confusing these requirements can lead to serious mistakes, even if the transformed output looks complicated.\n\nBefore selecting a tool, ask what the operation must achieve. Is the problem compatibility, integrity, password verification or confidentiality? The answer determines which family of transformations is appropriate. Use fictional inputs throughout this tutorial so that experimenting with the concepts does not expose actual customer information."
      ],
      [
        "Encoding solves a representation problem",
        "Computers store information as bytes, but interfaces do not always accept arbitrary bytes directly. Some protocols expect text, while others reserve certain characters for structural purposes. Encoding provides a defined way to represent information so that a compatible receiver can interpret it.\n\nBase64 is a common example. It represents binary data using a limited alphabet of text characters. Hexadecimal represents each byte using two hexadecimal digits. Both transformations can be reversed by anyone who knows the representation rules. Neither requires a secret key.\n\nOpen MCKI's Base64 Encoder and Decoder from the related tools section and enter a fictional message such as Hello. Encode it, then use the decoding operation to recover the original message. The experiment demonstrates a useful property: the representation changes, but the underlying information can be recovered. If a colleague receives the encoded value, they can decode it just as easily as you can.\n\nThis is why Base64 is suitable for many data exchange tasks but not for hiding passwords, private messages or access tokens. Its unfamiliar appearance is not a security boundary."
      ],
      [
        "Worked example",
        "Take the exact five-character text Hello, with an uppercase H and no spaces or line breaks. In UTF-8, those five ASCII characters occupy five bytes. Base64 represents them as SGVsbG8=, while hexadecimal represents them as 48656c6c6f. Try both transformations using MCKI's Base64 and Text and Hex tools.\n\nNotice that the Base64 representation contains eight characters, including padding. The hexadecimal representation contains ten characters. Encoding can therefore increase the size of a value instead of compressing it. Standard padded Base64 uses four output characters for each group of up to three input bytes, while hexadecimal uses two characters per byte.\n\nNow decode both results. Each should return Hello. Change the original input to hello with a lowercase h and repeat the experiment. The encoded output changes because the underlying bytes have changed. Adding a trailing newline would also change the result.\n\nThe useful lesson is that encoding operates on the actual representation of data, including details that may be visually subtle. When debugging an API, check the expected character encoding, whitespace and representation before assuming that a different encoded value indicates corrupted information."
      ],
      [
        "URL encoding has a different purpose",
        "Consider another part of the customer portal: a search link that includes the phrase tea & coffee. An ampersand has structural meaning in many URL query strings. If the phrase is inserted directly into a query parameter without appropriate encoding, the receiver may interpret part of the text as another parameter.\n\nA component encoder can represent the phrase as tea%20%26%20coffee. The percent escapes represent bytes associated with characters that need special treatment in that context. Form-style query encoding may instead represent spaces using plus signs. The correct representation depends on the interface and how it decodes the value.\n\nMCKI's URL Encoder and Decoder can help you explore this distinction with sample text. Encode the parameter value rather than indiscriminately encoding an entire URL, because the URL's structural separators may need to remain intact. Decode a sample once and inspect the result before applying additional decoding.\n\nAs with Base64, URL encoding is reversible and provides no confidentiality. Avoid placing passwords or sensitive tokens in URLs simply because they have been encoded. URLs may be recorded in browser history, application logs or other systems."
      ],
      [
        "Hashing helps compare data",
        "Return to the second requirement: checking a downloaded file against a trusted release. A cryptographic hash function takes input bytes and produces a digest. A small change to the input generally produces a very different digest. Unlike encoding, a cryptographic hash is not designed to provide a reversible representation of the original data.\n\nSuppose a software publisher provides a SHA-256 digest through a trusted channel. You calculate the digest of your downloaded file using a suitable hashing utility and compare the two values. If they differ, the file does not match the expected bytes. If they match, that provides strong evidence of byte-level consistency, assuming the hash algorithm and expected digest are trustworthy.\n\nA digest alone does not prove who created the file. If an attacker can replace both a download and the published digest, the comparison may still succeed. Authenticity requires an appropriate trust mechanism, such as verified digital signatures or authenticated distribution.\n\nThis distinction is useful whenever you work with checksums, file verification or application data. Hashing is a comparison mechanism, not a method for concealing a recoverable message."
      ],
      [
        "Password hashing is a specialized task",
        "A customer portal should not store passwords in reversible encodings. It also should not rely on a single fast general-purpose hash of each password. Attackers who obtain a password database can test candidate passwords against such hashes at high speed.\n\nDedicated password hashing algorithms, including Argon2id and bcrypt, are designed to make password guessing more expensive when configured appropriately. They incorporate salts and configurable computational costs. A salt helps prevent identical passwords from automatically producing identical stored representations and reduces the usefulness of precomputed attacks.\n\nUse MCKI's bcrypt utility only with an invented demonstration password. Generate a sample hash and observe its representation. Repeating the operation with a fresh random salt can produce a different stored hash even when the input password is unchanged. A proper password verification function uses the stored hash parameters and salt to check a candidate password.\n\nProduction authentication requires a reviewed implementation, suitable parameters, secure transport, rate limiting and broader account protection. A demonstration utility is useful for understanding the format and behavior, but it is not a complete authentication system."
      ],
      [
        "Encryption addresses confidentiality",
        "The third requirement involves information that authorized parties must be able to recover while unauthorized parties should not be able to read it. Encryption addresses this requirement using cryptographic keys and appropriate algorithms. Modern applications should use reviewed authenticated encryption constructions, which also provide protection against unauthorized modification of ciphertext.\n\nMCKI's AES utility can help illustrate the difference between plaintext and ciphertext using fictional data. Its output should not be treated as evidence that a production encryption design is secure. Security depends on the exact mode, key generation, nonce handling, authentication and storage arrangements.\n\nFor example, keeping an encryption key next to the encrypted information in a location accessible to the same unauthorized party can defeat the intended confidentiality. Reusing nonces in modes that require uniqueness can also create serious vulnerabilities. Follow the requirements of the chosen cryptographic library and construction rather than inventing your own format.\n\nUnlike Base64, encryption requires appropriate secret material to recover protected plaintext. Unlike password hashing, it is intended to allow authorized recovery. These are different goals, not interchangeable levels of the same operation."
      ],
      [
        "Choose the right tool before transforming data",
        "For transport compatibility, choose the encoding required by the receiving interface. For comparing a file against a trusted fingerprint, use an appropriate cryptographic digest. For password storage, use a dedicated password hashing implementation. For recoverable confidential data, use reviewed authenticated encryption and a sound key management design.\n\nFrequently asked questions arise when these operations are combined. Is encrypted data sometimes Base64 encoded? Yes, binary ciphertext may be encoded for transport, but the encoding does not provide the security. Can a hash be decoded? A cryptographic hash has no general decoding operation, although weak or predictable inputs can be guessed and compared. Should real credentials be pasted into a browser demonstration? Prefer fictional examples and follow your organization's security rules.\n\nMCKI's related utilities let you explore these distinctions through controlled experiments. Their educational value comes from understanding why the outputs differ and choosing the correct operation for the task, not from making information look unreadable."
      ],
      [
        "Inspect the bytes before comparing encoded values",
        "The same visible text can produce different bytes when applications use different character encodings or Unicode normalization forms. Before comparing Base64 values or digests, agree on UTF-8, normalization where appropriate, and whether a trailing newline is included. A mismatch alone does not establish corruption or tampering."
      ],
      [
        "Check authenticated encryption requirements",
        "Confidentiality alone does not establish message integrity. Use established authenticated encryption implementations and follow their nonce and key management requirements rather than designing a custom cipher. For AES-GCM, never reuse a nonce with the same key; reject authentication failures without releasing unauthenticated plaintext."
      ],
      [
        "Identify the security properties of a transformation",
        "When evaluating an unfamiliar transformation, identify whether recovery requires a secret key, whether integrity is authenticated and whether the output is intended for transport or storage. These questions distinguish security properties from superficial changes in appearance."
      ]
    ],
    "tools": [
      "base64",
      "hex-text",
      "bcrypt",
      "aes-encrypt"
    ]
  },
  {
    "slug": "understand-percentages",
    "title": "Calculate percentages without common mistakes",
    "category": "Calculators",
    "intro": "A discount, a price increase and a change in a conversion rate can all be expressed as percentages, but they answer different questions. Follow a small shop through a day of pricing decisions and learn to choose the right calculation, check the result and avoid misleading comparisons.",
    "sections": [
      [
        "Start with the question behind the number",
        "Imagine you run a small stationery shop. A supplier offers a discount on a box of notebooks, a customer asks how much they will save during a promotion, and your weekly report shows that the proportion of visitors who bought something has increased. Each situation involves percentages, but using the same calculation for all three would produce confusing results.\n\nA percentage is a way of expressing a quantity relative to one hundred. The important word is relative. Before calculating anything, identify the quantity that represents the whole or the starting point. If a supplier offers 15 percent off a price, the original price is the reference. If you want to know how much sales increased, the earlier sales figure is usually the reference. If you are comparing two rates, you may need to distinguish an absolute difference in percentage points from a relative percentage change.\n\nMCKI's Percentage Calculator and general calculator can help with the arithmetic. The more valuable skill is knowing which question to ask before entering the numbers."
      ],
      [
        "Find a percentage of an amount",
        "The supplier normally charges 200 currency units for a box of notebooks and offers a 15 percent discount. To calculate the discount amount, divide 15 by 100 to obtain 0.15, then multiply by 200. The result is 30 currency units.\n\nThis answers the question of how much the discount is, not what the final price will be. To find the amount payable, subtract 30 from 200, leaving 170. You can also multiply the original price by 0.85, because paying after a 15 percent discount means paying 85 percent of the original amount.\n\nOpen the Percentage Calculator from the related tools section and use the operation that finds a percentage of a value. Enter 15 and 200, following the labels displayed by the tool. Check that the result represents 30. Then use the general calculator to subtract that amount from the original price if needed.\n\nKeeping the intermediate amount visible makes it easier to explain the calculation to someone else. It also helps prevent a common mistake: reporting the discount amount as though it were the final price."
      ],
      [
        "Worked example",
        "Suppose the shop sells a product for 200 and reduces its price by 15 percent during a promotion. The new price is 170. When the promotion ends, an employee tries to restore the original price by increasing 170 by 15 percent. The calculation produces 195.50, not 200.\n\nWhy did the two changes fail to cancel? The first percentage was calculated from 200, whereas the second was calculated from 170. The first change removed 30, but the second added only 25.50.\n\nTo restore the original price, divide the desired increase of 30 by the current price of 170, then multiply by 100. The required increase is approximately 17.65 percent, calculated as (200 − 170) / 170 × 100. The exact value is a repeating decimal, so using the rounded percentage may introduce a small difference depending on how the final price is rounded.\n\nTry the two calculations separately in MCKI's calculator. Write down the starting value beside each result. This simple habit makes the changing denominator visible and explains why equal percentage increases and decreases do not generally cancel each other."
      ],
      [
        "Compare two prices using the correct starting value",
        "Later, the supplier increases the cost of another item from 80 to 100. The absolute increase is 20 currency units. To express the increase as a percentage, divide 20 by the original cost of 80 and multiply by 100. The result is a 25 percent increase.\n\nIf the supplier later reduces the price from 100 to 80, the absolute change is still 20, but the starting value is now 100. The decrease is therefore 20 percent. Both calculations are correct because they describe different directions of change.\n\nThe general formula for relative change is the new value minus the original value, divided by the original value, multiplied by 100. A positive result usually indicates an increase and a negative result indicates a decrease when the starting value is positive.\n\nIf the starting value is zero, ordinary relative percentage change is undefined. For example, going from zero orders to five orders should be reported as an increase of five orders, rather than an invented percentage. Negative starting values can also produce unintuitive results, so explain the absolute change and context when reporting them."
      ],
      [
        "Understand consecutive discounts",
        "A customer brings two promotional vouchers to the counter. One offers 20 percent off and the other offers a further 10 percent off the discounted price. Assuming the shop permits both vouchers to be applied sequentially, the total reduction is not automatically 30 percent.\n\nStarting from 100, the first discount leaves 80. The second discount removes 10 percent of 80, which is 8, leaving 72. The combined saving is 28, or 28 percent of the original price.\n\nYou can express the same calculation using multipliers: 100 multiplied by 0.80 and then by 0.90 equals 72. The product of the multipliers tells you what proportion of the original price remains.\n\nUse the general calculator to test a different pair of discounts and compare the result with simply adding their percentages. Check the actual promotion terms as well. Some offers are applied to the original price, some cannot be combined, and some exclude particular items. Arithmetic can explain the result of a specified rule, but it cannot determine which commercial rule applies."
      ],
      [
        "Distinguish markup from gross margin",
        "The shop buys a notebook for 80 and sells it for 100. The difference is 20. If you divide that difference by the purchase cost of 80, the markup is 25 percent. If you divide the same difference by the selling price of 100, the gross margin is 20 percent, assuming the stated cost is the relevant cost of goods sold.\n\nThese two percentages answer different business questions. Markup describes how much the selling price exceeds cost relative to cost. Gross margin describes the share of revenue remaining after the relevant direct cost. Neither figure automatically represents net profit, because other expenses such as rent, payment fees and wages may still need to be deducted.\n\nFor a target gross margin of 25 percent on a cost of 80, divide 80 by 0.75. The result is approximately 106.67 before any additional adjustments. Simply adding 25 percent to the cost would produce 100 and a gross margin of only 20 percent.\n\nThis example shows why identifying the denominator is more useful than memorizing an isolated formula."
      ],
      [
        "Read reports in percentage points",
        "At the end of the week, the shop reviews its online conversion rate. Last week, 10 percent of visitors completed a purchase. This week, 12 percent did. The difference is two percentage points, calculated by subtracting 10 from 12. The relative increase in the rate is 20 percent, calculated by dividing that difference by the original rate of 10 percent.\n\nA report that says conversion increased by 20 percent may sound more dramatic than one that says it increased by two percentage points, but both can be accurate if clearly labelled. Neither statement alone tells you how many extra purchases occurred, because visitor counts may have changed.\n\nFor example, 10 percent of 1,000 visitors is 100 purchases, while 12 percent of 500 visitors is 60 purchases. The conversion rate improved even though the number of purchases fell. Keep the underlying counts alongside percentages when interpreting reports. A calculator helps you verify arithmetic, but the surrounding data determines what the result means."
      ],
      [
        "Frequently asked questions and a final check",
        "Should percentages be rounded before calculating? Usually keep intermediate precision and round the final displayed result according to the relevant pricing or reporting rules. Is 100 percent always the maximum? No. A share of a fixed whole is normally bounded by 100 percent, but a relative increase can exceed it. Can a percentage calculator tell me whether a price is fair? No. It can verify the arithmetic, while value depends on the product, terms and alternatives.\n\nBefore accepting a result, identify the original value, the new value or rate, and the question being answered. Estimate the result mentally when possible. A 15 percent discount on 200 should be smaller than a 20 percent discount of 40, which makes 30 a plausible result.\n\nMCKI's calculators are useful for checking these operations without repeatedly writing formulas by hand. Their practical benefit is strongest when you understand the calculation and can explain the result to a customer, colleague or reader."
      ],
      [
        "Handle a zero starting value",
        "A percentage change from zero is undefined because the formula divides by the original value. If sales rise from zero to 20 units, report the absolute increase of 20 units rather than inventing a percentage. When the baseline is negative, percentage change can also be misleading; explain the starting and ending values and the business meaning of the movement."
      ],
      [
        "Reconcile rounded totals",
        "Three equal shares rounded to two decimal places each appear as 33.33%, totaling 99.99%. This is a rounding artifact, not necessarily missing data. Keep full precision during calculations and round only for presentation. If displayed shares must sum to exactly 100%, document the allocation rule and apply it consistently."
      ],
      [
        "Compare changes using different denominators",
        "When comparing two percentage changes, record the denominator for each calculation. A reduction from eighty to sixty is twenty-five percent, while returning from sixty to eighty requires an increase of approximately thirty-three and one-third percent."
      ]
    ],
    "tools": [
      "percentage-calculator",
      "web-calculator"
    ]
  },
  {
    "slug": "csv-data-checklist",
    "title": "Prepare CSV exports without losing identifiers or columns",
    "category": "Development",
    "intro": "A spreadsheet export can look correct and still damage records during an import. Follow a fictional inventory migration from a small CSV sample to a verified application import, using MCKI's conversion and comparison tools to understand what happens to identifiers, columns and values.",
    "sections": [
      [
        "Start with the records you need to preserve",
        "Imagine you manage a small shop with a spreadsheet containing product identifiers, names and prices. You are moving the inventory into a new application that accepts structured records. The spreadsheet can export a CSV file, so the migration appears straightforward. However, some product identifiers begin with zeros, several names contain commas, and a few products do not yet have a price. These details matter because a successful file upload does not guarantee that the information has survived unchanged.\n\nBefore exporting the entire inventory, identify the destination's required fields and data types. Ask whether product identifiers are text or numbers, whether prices may be empty, and whether the application requires a unique identifier for every product. Check the expected delimiter and character encoding. Write these decisions down as a small data contract.\n\nThe objective is not merely to turn CSV into JSON. It is to preserve the meaning of each record as it moves between applications. MCKI's CSV and JSON Converter helps inspect the representation, while the related JSON Formatter and Text Diff utilities help review intermediate results."
      ],
      [
        "Create a small representative export",
        "Instead of beginning with thousands of rows, prepare a test spreadsheet containing a handful of fictional products. Include an identifier such as 0012, a name containing a comma, a name containing quotation marks, a missing price and a name containing a non-ASCII character. If your real inventory contains multiline descriptions, include a representative multiline field too.\n\nExport the sample using the settings intended for the full migration. Open the CSV in a plain text editor rather than relying exclusively on its spreadsheet appearance. Spreadsheet software may automatically interpret identifiers as numbers or display dates in a different format. A plain text view helps reveal the actual characters written to the file.\n\nCheck whether the first row contains the expected column names. Look for unexpected separators, extra blank rows and unusual characters at the beginning of the file. Some UTF-8 exports include a byte order mark, which receiving software must handle appropriately. Testing a small sample makes these problems easier to investigate without repeatedly processing the entire inventory."
      ],
      [
        "Worked example",
        "Consider a CSV header of id,name,amount followed by the record 0012,\"Notebook, blue\",19.50. Although the record contains three comma characters, it has only three fields. The comma inside the quoted product name belongs to that name rather than separating two columns.\n\nOpen MCKI's CSV and JSON Converter and select the CSV-to-JSON operation. Paste the header and fictional record on separate lines. Inspect the resulting object. The expected identifier is the string 0012, the name is Notebook, blue, and the amount represents 19.50 according to the converter's output conventions.\n\nThe distinction between a string and a number is important. A CSV parser may return all field values as strings, which is a reasonable starting point because CSV itself does not carry a complete type schema. The receiving application may subsequently convert the amount to a decimal number. It should not automatically convert the identifier to a number if the leading zeros are meaningful.\n\nUse the JSON Formatter to inspect the output structure and distinguish quoted string values from numeric values. If the converter's result differs from the destination's requirements, apply a deliberate transformation in the import process rather than silently changing the original data."
      ],
      [
        "Understand quoting and record boundaries",
        "A CSV file is not reliably parsed by splitting every line at every comma. Fields may contain separators, quotation marks and line breaks. In conventional comma-separated CSV, a field containing a comma or newline is enclosed in double quotation marks. A double quotation mark inside a quoted field is represented by two consecutive double quotation marks.\n\nFor example, a product description containing the words 12\" ruler needs appropriate quoting so the quotation mark remains part of the value. A multiline address may occupy more than one physical line in the file while still belonging to one logical record.\n\nTest these cases with the converter and compare the number of parsed fields with the header. A three-column export should produce three corresponding values per valid record, including an empty value when the final field is intentionally blank. Do not estimate the number of records simply by counting newline characters if multiline fields are permitted.\n\nSome regional spreadsheet exports use semicolons instead of commas. Check the actual delimiter and the tool's supported input format. If necessary, export again with compatible settings rather than replacing every semicolon or comma indiscriminately, which could damage legitimate field content."
      ],
      [
        "Keep identifiers, amounts and missing values distinct",
        "Return to the identifier 0012. If the new application stores it as the number 12, it may no longer match the supplier's product catalogue. Worse, two identifiers that differ only in leading zeros could collapse into the same numeric value. Treat identifiers as text whenever their exact character sequence matters.\n\nPrices require a different decision. The string 19.50 and a numeric value of 19.5 may represent the same amount, but the application should use an appropriate decimal or monetary representation for calculations. Decide how the destination handles decimal separators and currency units. A value such as 19,50 can be ambiguous if the file's delimiter and regional number conventions are not clearly defined.\n\nMissing values also deserve explicit rules. An empty price may mean that a product has not been priced yet. A zero price may mean that the product is free. These are different business states. Decide whether an empty field should remain an empty string, become null or be rejected by the importer. Do not apply a blanket conversion that replaces all missing values with zero.\n\nThe converter exposes the parsed values, but only the destination's data contract can determine what those values should mean."
      ],
      [
        "Verify the conversion before importing",
        "After converting the sample, inspect the JSON with the formatter. Confirm that every object contains the intended property names and that no unexpected column has appeared. Compare each identifier, name and amount against the original sample.\n\nMCKI's Text Diff utility can help compare two textual exports when you are investigating a specific change. Keep in mind that differences in indentation, quoting or field order may be harmless, while a single changed identifier can be critical. A text comparison is a diagnostic aid, not a complete semantic validation of your inventory.\n\nNext, import the sample into a staging database or disposable test project. Confirm the number of accepted records, inspect any rejected records and check that the application displays the intended values. Search for the product identifier 0012 and verify that it remains distinguishable from 12 where the business rules require that distinction.\n\nIf your import performs calculations, reconcile the resulting totals with independently calculated expectations. A successful conversion message does not prove that every downstream database operation succeeded."
      ],
      [
        "Prepare the full migration and protect the export",
        "Once the sample behaves correctly, export the full inventory using the same settings. Keep an untouched copy and record the date of the export. If the file contains customer information or confidential prices, follow your organization's data handling rules and avoid using real records in demonstrations. Browser-based processing does not eliminate every risk associated with shared computers or browser extensions.\n\nWhen producing CSV files that other people will open in spreadsheet software, consider formula injection separately. Values beginning with characters interpreted as formulas can behave unexpectedly when opened in certain spreadsheet applications. CSV quoting alone does not reliably neutralize that behavior. Use a reviewed export strategy appropriate to the destination and test it with harmless sample values.\n\nRun the full import through a controlled process that reports accepted and rejected records. Compare counts and check for duplicate identifiers. Preserve an audit trail and use a rollback or recovery procedure where the application supports one. Do not discard the original export immediately after a successful import."
      ],
      [
        "Frequently asked questions and final verification",
        "Why does a spreadsheet remove leading zeros? It may interpret an identifier as a number; configure the column as text before importing when exact identifiers matter. Can JSON conversion fix a malformed CSV automatically? Not reliably, because missing or incorrect separators may make the intended record ambiguous. Does an empty field mean zero? Only if the destination's documented rules say so.\n\nBefore completing the migration, compare the original and imported record counts, inspect representative values and reconcile important totals. MCKI's converter, formatter and comparison utilities help you understand the intermediate representations and investigate discrepancies. Their practical value is reducing guesswork before data reaches the destination, not guaranteeing that an arbitrary import will succeed. A verified migration preserves both the records and their intended meaning."
      ],
      [
        "Check spreadsheet formula interpretation",
        "A CSV field containing a leading equals sign or, depending on the spreadsheet and import settings, other prefixes such as plus, minus or at-sign may be interpreted as a formula by spreadsheet software. Treat untrusted exports as data, and use the spreadsheet import controls or a documented export policy to prevent formula execution. Verify that any protective transformation does not silently alter identifiers or legitimate text."
      ],
      [
        "Validate record counts after conversion",
        "Compare the number of parsed records rather than counting physical lines, because quoted fields can contain line breaks. Check totals for numeric columns and compare a sample of identifiers against the source. Preserve the original file until the destination import has been reconciled."
      ],
      [
        "Test empty fields and incomplete records",
        "Include a fixture containing an empty field, a quoted empty string and a missing final column. Check how the destination distinguishes these cases before importing records, because different applications may assign different defaults or reject incomplete rows."
      ]
    ],
    "tools": [
      "csv-json",
      "json-formatter",
      "text-diff"
    ]
  },
  {
    "slug": "timestamp-timezones",
    "title": "Convert Unix timestamps between seconds, milliseconds and UTC",
    "category": "Development",
    "intro": "An API timestamp can describe the correct instant while displaying a surprising date on your screen. Follow a fictional order-processing application through timestamp conversion, timezone display and scheduled reporting, using MCKI's date utilities to verify each decision.",
    "sections": [
      [
        "Begin with the event, not the displayed clock",
        "Imagine you maintain an online shop that records orders through an API. A customer places an order shortly after midnight in their region, but a support employee sees the order listed under the previous calendar day. Meanwhile, an automated daily report appears to include the order in a different reporting period. Before changing the database or blaming the application, determine whether the systems disagree about the actual instant or simply display that instant using different timezones.\n\nAn instant is a particular point on the timeline. A local clock reading describes how that instant appears in a particular region. Two people can see different clock readings while referring to the same event. Conversely, two people who both say nine in the morning may mean different instants if they are in different timezones.\n\nMCKI's Unix Timestamp Converter helps you inspect the numeric representation of an instant. The Date Calculator and cron utility address related but distinct questions. Understanding those distinctions helps you avoid fixing the wrong part of an application."
      ],
      [
        "Identify whether the API uses seconds or milliseconds",
        "A Unix timestamp commonly represents elapsed seconds from the Unix epoch, which begins at 1970-01-01 00:00:00 UTC. Some systems instead express the elapsed time in milliseconds. JavaScript's Date constructor, for example, accepts a numeric timestamp in milliseconds, while many Unix-oriented interfaces use seconds.\n\nSuppose the order API returns 1700000000. Interpreted as seconds, this represents 2023-11-14 at 22:13:20 UTC. The corresponding millisecond value is 1700000000000. Multiplying by one thousand converts seconds to milliseconds, and dividing by one thousand performs the reverse conversion, subject to the precision you intend to retain.\n\nOpen MCKI's timestamp utility and test the value using the appropriate unit. If the result appears close to January 1970 when you expected a modern date, investigate whether a seconds value was interpreted as milliseconds. Do not rely solely on the number of digits to determine the unit. Older dates, negative values and future dates can have different lengths. The API contract is the authoritative source for the intended representation.\n\nWhen writing application code, use explicit variable names such as timestampSeconds or timestampMilliseconds to make the unit visible during review."
      ],
      [
        "Worked example",
        "Consider an order created at 2024-01-01 00:00:00 UTC. Its Unix timestamp is 1704067200 seconds, or 1704067200000 milliseconds. Enter these values into the timestamp converter using their respective units and compare the resulting UTC dates. Both should describe the same instant.\n\nFor a customer using a UTC+05:00 offset, the local clock reads 2024-01-01 05:00:00. For a support employee using a UTC-05:00 offset, the local clock reads 2023-12-31 19:00:00. The calendar dates differ, but the underlying timestamp remains identical.\n\nThis is an important debugging test. If two systems display different dates, convert both representations to the same reference before deciding that one system is wrong. If their timestamps agree, the discrepancy may be a display or reporting policy rather than an incorrect stored event.\n\nUse fictional records for the exercise. Record the input value, its unit, the expected UTC representation and the intended local display. This creates a small repeatable test case that can also be used when reviewing application changes."
      ],
      [
        "Distinguish offsets from named timezones",
        "An offset describes the difference between a local clock and UTC at a particular instant. For example, UTC+05:00 means that the local clock is five hours ahead of UTC. A named timezone, such as Asia/Karachi or America/New_York, represents a set of regional clock rules that may include historical changes and seasonal adjustments.\n\nThis distinction matters when a customer schedules an appointment for a future local time. A fixed offset may describe the correct instant today but fail to describe the intended clock time after a seasonal change in another region. For recurring appointments, retain the intended named timezone and local scheduling rule where the application requires them.\n\nAn ISO 8601 representation such as 2024-01-01T05:00:00+05:00 makes the offset explicit. The equivalent UTC representation is 2024-01-01T00:00:00Z. A date-time string without an offset or timezone may be interpreted differently by different systems.\n\nWhen debugging an API, check whether the contract expects a UTC instant, an offset-bearing date-time, a local date-time or a calendar date without a time. A birthday, for instance, often needs a calendar date rather than an instant that changes its displayed date across regions."
      ],
      [
        "Calculate elapsed time and calendar days separately",
        "The shop also promises to process certain orders within two calendar days. A developer might be tempted to convert two days into 172800 seconds and add that duration to the order timestamp. That may be appropriate for a fixed 48-hour deadline, but it is not automatically equivalent to adding two local calendar days.\n\nIn regions that change their clocks seasonally, a local calendar day can contain 23 or 25 hours. Month boundaries create other distinctions: adding one calendar month is not the same as adding a fixed number of days. Business days introduce additional rules for weekends and holidays.\n\nUse MCKI's Date Calculator to explore supported date arithmetic with sample dates. Compare the result with the actual business requirement. If the requirement specifies working days, verify which holiday calendar and regional rules apply rather than assuming a generic calculator knows your organization's schedule.\n\nWrite deadlines in unambiguous language. A promise of 48 elapsed hours, a promise of two calendar days and a promise of two business days can produce different results. Choosing the correct interpretation is a business decision before it becomes a programming calculation."
      ],
      [
        "Verify scheduled reports in the scheduler's timezone",
        "Return to the daily order report. The business wants it to run at nine every morning according to its operating timezone. In a conventional five-field cron expression, 0 9 * * * describes a schedule at minute zero of hour nine each day. However, that expression alone does not specify which timezone the scheduler uses.\n\nUse MCKI's cron utility to inspect the expression and understand its fields. Then check the actual scheduling service's documentation and configuration. Some schedulers use UTC by default, others inherit a server timezone, and some allow a named timezone to be configured explicitly. Cron dialects can also differ in their number of fields and supported syntax.\n\nIf the business operates at a fixed UTC+05:00 offset, nine in the morning corresponds to 04:00 UTC. A scheduler configured for UTC would therefore need the corresponding UTC schedule for that requirement. A region with seasonal clock changes may instead require a named timezone or a scheduling mechanism that preserves the intended local time.\n\nThe cron utility helps interpret an expression; it does not guarantee how a particular deployment will handle skipped or repeated local times, outages or missed executions."
      ],
      [
        "Test the boundaries before releasing a change",
        "Build a small set of test cases before changing the order application. Include the Unix epoch, a known modern timestamp in both units, an event near midnight UTC and an event near a month or year boundary. Where relevant, include dates around seasonal clock transitions and a leap day.\n\nFor each case, record the expected stored instant and the expected display in the business timezone. Verify the API response, database representation and user interface separately. If a daily report groups orders by local business date, confirm that its query boundaries represent the start and end of that local date rather than an unrelated UTC calendar day.\n\nAvoid rounding millisecond values prematurely if event ordering depends on subsecond precision. Also check whether the database and API preserve the same precision. A successful conversion in a utility is a useful diagnostic result, but it does not prove that the complete application stores, displays and queries dates consistently."
      ],
      [
        "Frequently asked questions and final checks",
        "Does a Unix timestamp contain a timezone? A numeric timestamp identifies an instant according to its defined unit and epoch; it does not preserve the original regional timezone. Why does the same timestamp display different dates? Local timezone conversion can move the displayed clock across midnight. Is a ten-digit timestamp always in seconds? No. Check the documented unit. Does a cron expression guarantee a local execution time? Only when interpreted with the scheduler's timezone, dialect and execution rules.\n\nThe practical workflow is to identify the unit, verify the instant, choose the intended display timezone and test the relevant scheduling or calendar rules. MCKI's timestamp, date and cron utilities help investigate these stages individually. Use their results as reproducible checks, then validate the actual application behavior against the requirements."
      ],
      [
        "Test an ambiguous local time",
        "During a daylight saving fall-back transition, a local time such as 01:30 may occur twice. During a spring-forward transition, some local times never occur. A scheduling interface should define whether ambiguous times use the earlier or later offset, and whether nonexistent times are rejected or shifted. Store the named timezone alongside recurring local schedules, and test the policy using a date when that zone actually changes its clocks. An offset alone cannot describe future daylight saving rules."
      ],
      [
        "Check precision at storage boundaries",
        "A database storing timestamps to the nearest second cannot preserve millisecond ordering within the same stored second. If several events occur within one second, use an additional sequence identifier when ordering matters. Test serialization and database round trips with fractional seconds and document whether the application rounds or truncates them."
      ],
      [
        "Verify schedules across clock changes",
        "For an automated schedule, record the intended local timezone alongside the expression and test occurrences on both sides of a daylight saving transition. A fixed UTC schedule and a recurring local appointment do not necessarily remain aligned."
      ]
    ],
    "tools": [
      "timestamp",
      "date-calculator",
      "crontab"
    ]
  },
  {
    "slug": "qr-code-print-check",
    "title": "Check QR code readability before printing",
    "category": "Creative",
    "intro": "A QR code that scans perfectly on a computer screen may fail on a printed flyer. Follow a fictional café preparing a menu QR code, from selecting the destination and generating the symbol to checking print dimensions, physical readability and the customer experience.",
    "sections": [
      [
        "Start with what the customer needs to do",
        "Imagine a café wants to replace frequently reprinted paper menus with a QR code on each table. A customer should be able to scan the code, open the menu and find prices without asking a member of staff for help. The café also wants to place the same code on a small promotional flyer. Generating a QR image takes little time, but the usefulness of the finished design depends on several decisions that happen before and after generation.\n\nBegin by defining the intended action. Is the code supposed to open a menu, display contact information or direct someone to an event registration page? Decide what the customer should see after scanning and whether that destination works on a mobile device. A technically readable code that opens a broken page or an unsuitable desktop layout still fails its purpose.\n\nMCKI's QR Generator and QR Decoder support the creation and inspection stages. The Image Converter can help prepare a compatible image format when the printing workflow requires one. Each tool addresses a separate part of the task."
      ],
      [
        "Choose a destination that can survive the print run",
        "The café decides to link to a menu page on its own website. Before generating the code, open the intended HTTPS address on a phone and check that the page loads without requiring an unnecessary account or application. Confirm the spelling of the domain, the path and any query parameters. Use a fictional address such as https://example.com/menu for practice.\n\nA static QR code stores its encoded content. If that content is a URL, printing the code does not create an automatic ability to change the URL later. The café can update the menu content at the same address, or manage a redirect at a stable address it controls. If it loses control of that address, however, the printed symbol cannot be edited remotely.\n\nAvoid embedding private customer details, authentication tokens or confidential information in a public code. Anyone who can scan or photograph the symbol can potentially recover its encoded content. For a long-lived printed campaign, choose a destination that the business expects to maintain and document who is responsible for keeping it available."
      ],
      [
        "Generate a clean symbol before adding design elements",
        "Open MCKI's QR Generator and enter the sample destination. Generate the symbol and inspect the preview. The small square elements that make up the pattern are called modules. Their arrangement carries encoded information along with patterns that help scanners locate and interpret the symbol.\n\nStart with a conventional dark pattern on a light background. Keep the surrounding blank margin, known as the quiet zone, free of text, borders and decorative elements. Standard QR codes require a quiet zone four modules wide on each side. This margin is part of the usable design area, not wasted space that should be cropped away.\n\nIf the generator offers an error correction setting, remember that increased error correction can require more modules for the same payload. It does not make arbitrary decoration safe. Covering essential patterns or introducing poor contrast can prevent a scan even when error correction is available.\n\nSave an unmodified reference export before experimenting with colors or branding. That reference gives you a known design to compare against if a later version becomes difficult to scan."
      ],
      [
        "Worked example",
        "Suppose the generated QR symbol contains 29 modules across. With a four-module quiet zone on both sides, the total width is 37 modules. If the print designer chooses a module width of 0.5 millimetres, the full printed image including the quiet zone will measure 18.5 millimetres across.\n\nThis calculation describes the geometry of an illustrative symbol, not a universal minimum print size. A real code may have a different module count depending on the encoded content and generation settings. Scanning distance, printer quality, material and lighting all influence readability.\n\nFor another example, a 37-module image printed at a total width of 37 millimetres gives each module a width of one millimetre. The larger design may be easier to scan in some conditions, but it still needs physical testing.\n\nIf a printer requests a raster image at 300 pixels per inch, a 37-millimetre-wide image corresponds to approximately 437 pixels across. Prefer a source that preserves sharp module boundaries and sufficient resolution rather than stretching a small image to reach the requested dimensions. Where a suitable vector export is available and accepted by the printer, it can help preserve sharp edges during scaling.\n\nKeep the symbol square throughout the layout process. Changing its width independently of its height can distort the module geometry."
      ],
      [
        "Decode the exported file before sending it to print",
        "The café now has a QR image ready for its table card. Before placing a bulk print order, open MCKI's QR Decoder and select the exported image. Compare the decoded content with the intended destination character by character. Check the protocol, domain, path and any campaign parameters.\n\nA successful decode proves that the decoder could interpret that particular image under the conditions of the test. It does not prove that the destination is safe, that the website is available or that every phone will scan the printed version. Open the verified destination separately and inspect the resulting page.\n\nIf the print provider requires another image format, use the Image Converter where the required conversion is supported. Avoid unnecessary lossy compression, which can introduce artifacts around sharp black and white edges. Decode the converted export again. The file you verify should be the actual file sent to the designer or printer, not merely an earlier version that looked similar.\n\nIf the decoder fails, return to the clean reference export and compare the changes. Check whether the margin was removed, the symbol was stretched or the image became blurred during conversion."
      ],
      [
        "Test the physical material under realistic conditions",
        "Print a small sample at the intended final size. Do not rely on a large preview on a bright monitor, because that does not reproduce the limitations of paper, ink or the surrounding environment. Place the sample where the customer will actually encounter it.\n\nFor the café, test a table card under typical indoor lighting. Try scanning from a comfortable seated position with several different phones. Check whether reflections from a glossy laminate interfere with the camera. If the code will be used on curved packaging, test it on the actual curved surface rather than on a flat proof.\n\nThe flyer presents a different challenge. Its code may be viewed outdoors, folded or held at a different distance. Test the flyer separately even if it contains the same QR content. Record the print size, material and devices used, along with any failures.\n\nIf scanning is unreliable, increase the available size, improve contrast, restore the quiet zone or simplify the surrounding design. Change one factor at a time where practical so that you can identify which adjustment helped. Repeat the physical test before approving the production artwork."
      ],
      [
        "Verify the customer journey after scanning",
        "Once the physical code scans reliably, follow the complete customer journey. The menu should open quickly on a mobile connection, show current information and provide a clear way to navigate. Include a short readable destination or an alternative way to access the menu for customers who cannot scan the code.\n\nIf the business wants to measure campaign visits, it may use a dedicated landing address or appropriate campaign parameters. Verify that the exact encoded URL reaches the intended page and that redirects preserve required parameters. Follow applicable privacy requirements when configuring analytics.\n\nRemember that a QR scan and a recorded website visit are not necessarily the same event. A camera may recognize a symbol without the customer opening the link. A website visit may occur without an analytics event being recorded. Do not interpret analytics counts as a complete count of physical scans.\n\nKeep a copy of the approved artwork and the exact destination. Periodically check that the linked page still works, especially before reprinting old designs or distributing remaining stock."
      ],
      [
        "Frequently asked questions and print approval",
        "Can I change a printed static QR code? You cannot change the encoded symbol, but you may be able to update content or redirects at a destination you control. Is there one minimum size that works everywhere? No. The module count, print quality, scanning distance and environment all matter. Can a logo be placed inside the symbol? It can interfere with readability, so preserve essential patterns and test the actual design rather than assuming error correction will compensate.\n\nThe final workflow is straightforward: choose a stable destination, generate a clean symbol, preserve its geometry, decode the exported file, test a physical proof and verify the customer experience. MCKI's related utilities help with the digital preparation stages. Physical testing and destination maintenance remain essential parts of a reliable printed QR campaign."
      ],
      [
        "Check the quiet zone after layout export",
        "A QR symbol needs a clear surrounding margin. For a standard QR code, preserve a quiet zone at least four modules wide on every side. A 29-module symbol therefore needs a total width of at least 37 modules including its quiet zones. Inspect the final artwork rather than only the original generator preview, because cropping, decorative frames and nearby text can reduce this margin. Test the exported print proof before ordering a large quantity."
      ],
      [
        "Compare the printed code with its intended destination",
        "Retain a copy of the exact destination string and compare it with the decoded result from a printed proof. Test the proof under the expected lighting and viewing distance, not only on a bright computer display."
      ]
    ],
    "tools": [
      "qr-generator",
      "qr-decoder",
      "image-converter"
    ]
  },
  {
    "slug": "jwt-inspection",
    "title": "Inspect JWT claims without trusting them",
    "category": "Security",
    "intro": "When an API rejects a JSON Web Token, reading its claims can help explain the failure, but readable claims are not proof of identity. Follow a fictional application through token inspection, expiration checks and server-side verification using MCKI's developer utilities.",
    "sections": [
      [
        "Start with an authentication failure",
        "Imagine you maintain an inventory application with a browser frontend and a protected API. A test user signs in successfully, but a request to retrieve inventory records returns an HTTP 401 response. The frontend appears to have received an access token, so you need to determine whether the request contains the expected credential and whether the API considers that credential valid.\n\nBefore inspecting the token, check the application's documented authentication flow. Confirm that the request reaches the intended API and that the client sends credentials in the expected way. Review sanitized server diagnostics where you are authorized to do so. An authentication failure can result from missing credentials, expiration, an incorrect audience, an invalid signature or a configuration problem. The status code alone does not identify the precise cause.\n\nMCKI's JWT Decoder helps you inspect the structure and readable claims of a fictional token. Its Timestamp Converter helps interpret numeric time claims. These are diagnostic and educational tools; the protected API remains responsible for deciding whether a credential is trustworthy."
      ],
      [
        "Understand the structure before inspecting claims",
        "A commonly encountered signed JWT uses the compact JSON Web Signature representation, consisting of three dot-separated segments. The first contains a protected header, the second contains a payload, and the third contains signature data. The header and payload use Base64url encoding, a URL-safe representation related to standard Base64.\n\nEncoding does not make those contents confidential. Someone who possesses an ordinary signed JWT can generally read its header and payload without knowing the signing key. Other JWT representations, including encrypted tokens, have different structures and require different processing. Do not assume that every token is a readable three-segment value.\n\nThe header can describe the signing algorithm and provide a key identifier. The payload can contain registered claims and application-specific information. A JWS signature or MAC can establish integrity and authenticity relative to trusted key material; the application must separately validate the issuer, audience and other required claims.\n\nFor a learning exercise, use a synthetic token issued by an isolated test application with invented identifiers and no access to real services. Open the JWT Decoder and inspect the displayed header and payload. Never paste a live bearer credential into a public demonstration, support ticket or shared screenshot. Possession of a valid bearer token may allow access to the resources it authorizes."
      ],
      [
        "Worked example",
        "Suppose a fictional token contains an issuer claim of https://example.com/auth, an audience of demo-api, a subject of test-user-42 and an expiration claim of 1704067200. These are illustrative claim values, not a credential for an actual service.\n\nThe exp value is expressed as a JWT NumericDate, using seconds relative to the Unix epoch. Enter 1704067200 into MCKI's Timestamp Converter as seconds. The expected result is 2024-01-01 at 00:00:00 UTC. If the API receives the token after that instant, the expiration claim indicates that it should no longer be accepted, subject to the verifier's configured clock tolerance.\n\nNow imagine the protected inventory API expects an audience called inventory-api instead of demo-api. The displayed audience suggests another possible reason for rejection. A token intended for one recipient should not automatically be accepted by a different recipient.\n\nThese observations are useful for troubleshooting, but they are not a verification result. Anyone can write a JSON object containing those values. Even a payload with the correct audience and a future expiration does not establish that the expected issuer created or signed the token. The server must independently validate the credential using its trusted configuration."
      ],
      [
        "Read the claims in their application context",
        "The issuer claim, commonly named iss, identifies the party that issued the token. Compare it against the issuer configured for the application rather than assuming that a familiar-looking domain is sufficient. The audience claim, aud, identifies intended recipients and may be represented as a string or an array. Its meaning must be interpreted according to the token profile and application contract.\n\nThe subject claim, sub, identifies the principal described by the token. Its uniqueness and interpretation depend on the issuer and the application's identity model. It is not automatically a username or a globally unique customer identifier.\n\nThe expiration claim, exp, describes the time after which the token must not be accepted under the applicable validation rules. The not-before claim, nbf, describes when acceptance may begin. The issued-at claim, iat, describes issuance time and can support additional application policies. Not every JWT contains every registered claim, so the receiving application must enforce the claims required by its specific token profile.\n\nCustom claims such as roles or permissions may appear in the payload. Reading a role does not authorize an action. Authorization decisions must use validated identity information and the server's applicable access policies."
      ],
      [
        "Distinguish Base64url decoding from signature verification",
        "MCKI's Base64 utility can help demonstrate how text becomes an encoded representation and how the original bytes can be recovered. JWT segments use the Base64url variant, which differs from conventional Base64 in its alphabet and commonly omits padding. Use a compatible decoder for the actual representation instead of assuming that every Base64 tool accepts every variant.\n\nA decoder can display the contents of a syntactically valid header or payload without establishing whether the token has a valid signature. This is comparable to reading the contents of a document without verifying who issued it. The text may be accurate, fabricated or incomplete.\n\nSignature verification requires the expected cryptographic algorithm, suitable trusted key material and a maintained implementation. A token's header is itself untrusted input until the relevant validation succeeds. The receiving application must enforce its configured algorithm policy and must not let arbitrary token-supplied information determine what it trusts.\n\nUse the JWT Decoder to answer questions about representation and claim contents. Use the application's authentication library to answer whether a token is valid for that application. Keeping those responsibilities separate prevents a convenient debugging feature from becoming an accidental authentication mechanism."
      ],
      [
        "Verify credentials inside the receiving application",
        "Return to the inventory API. The development team should configure its authentication middleware according to the identity provider's documented token profile. That includes the trusted issuer, intended audience, accepted signing algorithms, appropriate verification keys and required time constraints. Key rotation and retrieval should follow the provider's supported mechanism and the application's trust configuration.\n\nUse a maintained library rather than implementing cryptographic verification manually. Configure it to reject invalid signatures and credentials that do not satisfy the application's required validation rules. After authentication succeeds, enforce authorization separately for the requested resource. A valid token does not automatically grant permission to read every inventory record.\n\nIn a controlled test environment, verify that expected credentials succeed and that expired credentials, credentials intended for another audience and malformed credentials are rejected. Use test identities and test signing infrastructure that cannot grant access to production systems.\n\nReview sanitized diagnostics to distinguish validation failures from missing permissions. Avoid logging complete tokens or confidential claims. An error report should contain enough information to diagnose the problem without creating another copy of a usable credential."
      ],
      [
        "Investigate time and environment mismatches",
        "Suppose the team confirms that the expected issuer and audience are configured correctly, but test users still encounter intermittent expiration failures. Compare the numeric time claims against a reliable UTC clock. Check whether the client and server clocks are synchronized and whether the application's time handling uses seconds rather than milliseconds.\n\nMCKI's Timestamp Converter can help reproduce a known claim value without relying on the browser's local display timezone. Record the expected UTC time and the observed validation time in the test report. Review the authentication library's clock tolerance policy rather than increasing it indiscriminately to hide a configuration problem.\n\nAlso check that the frontend and API belong to the same intended environment. Development, staging and production may use different issuers, audiences or key configurations. A credential issued for one environment may correctly fail in another. Document the expected configuration without exposing secrets or private keys.\n\nThese checks narrow down the failure while preserving the security boundary. The objective is to correct the underlying configuration, not to disable validation so that a request appears to work."
      ],
      [
        "Frequently asked questions and final checks",
        "Can I trust a token because a decoder displays valid JSON? No. Readable JSON is not proof of authenticity. Is a signed JWT encrypted? Not necessarily; ordinary signed JWT claims are generally readable. Does a future expiration prove validity? No, the receiving application must enforce all applicable verification requirements. Should I share a live token with a colleague to debug an error? Prefer sanitized diagnostics and synthetic examples instead.\n\nMCKI's JWT Decoder, Base64 utility and Timestamp Converter help you understand token representation and investigate claim-related problems. They do not replace the authentication and authorization controls of the receiving application. A reliable debugging workflow identifies the expected credential, inspects safe test data, verifies the configured trust rules and confirms the outcome through controlled application tests."
      ],
      [
        "Test key rotation without weakening verification",
        "A service may receive tokens signed by an older key during a planned rotation. Use the issuer's trusted key configuration and an explicit algorithm policy to select the verification key. Treat an unfamiliar key identifier as a verification problem, not permission to skip signature checks. Test both accepted and retired keys."
      ],
      [
        "Check expiry and clock tolerance",
        "When debugging token expiry, compare the server clock with the token timestamps and document any permitted clock tolerance. Do not treat a decoded claim as trustworthy until the receiving application has validated the signature and relevant claims."
      ]
    ],
    "tools": [
      "jwt-decoder",
      "base64",
      "timestamp"
    ]
  },
  {
    "slug": "text-length-and-unicode",
    "title": "Why word counts and character limits disagree",
    "category": "Text",
    "intro": "Understand the difference between visible characters, code units and encoded bytes before submitting text.",
    "sections": [
      [
        "Start with a known sample",
        "The phrase Hello world contains eleven ASCII characters including its space. Add a newline and compare the line and character totals. A trailing newline may be counted differently by different editors."
      ],
      [
        "Test Unicode separately",
        "The letter é can be represented by one code point or by e followed by a combining accent. Both can look identical. UTF-8 byte counts and JavaScript string lengths need not match the number of visible characters."
      ],
      [
        "Choose the correct limit",
        "A database byte limit, a social platform character limit and a document word limit are different constraints. Check the destination specification and test the actual submission rather than assuming the counter uses the same rules."
      ],
      [
        "Clean text carefully",
        "Remove unwanted spaces only when they are not meaningful. Indentation in code and line breaks in addresses may need to remain intact. Compare the cleaned copy with the original before replacing it."
      ],
      [
        "Choose the correct length metric",
        "The emoji 😀 is one Unicode code point, two UTF-16 code units and four UTF-8 bytes. A family emoji can contain several code points while forming one extended grapheme cluster under Unicode segmentation; rendering depends on font and platform support. A database byte limit, JavaScript string length and visible character limit therefore need different checks. Use the metric specified by the destination system."
      ],
      [
        "Build an acceptance fixture for a text field",
        "Use a synthetic input that exposes more than one counting rule: \"Aé🙂\" contains three visible symbols, four UTF-16 code units and seven UTF-8 bytes. This is why a JavaScript string length, a file-size limit and a user-facing character count can disagree. A combining accent introduces another dimension: an e followed by a combining acute accent may look like a single é while containing two code points. Inspect the exact representation with the Unicode utility rather than trusting what the rendered text looks like.\n\nFor an API that imposes a byte limit, create examples just below, exactly at and just above the documented boundary. Try ASCII and multilingual input, as well as a trailing line break. Record the expected accept or reject result and check the destination itself. Do not truncate in the middle of a UTF-8 sequence or blindly slice a string to a visual-character budget. If the receiving system specifies normalization, apply that explicitly and document which version is transmitted."
      ],
      [
        "Review an editorial change without silently changing the text",
        "Imagine editing copy that contains a name, an emoji and a paragraph break. Keep the original in one side of the Text Diff tool and enter the cleaned copy on the other. Compare differences after each operation so that a space cleanup cannot hide an accidental punctuation change. Word-frequency counts can identify repeated terms, but they do not determine whether the words are appropriate or needed. Use the output as a diagnostic, then read the sentence in context. If you are pasting into a form with a live counter, compare its displayed count with your sample before relying on any local count."
      ],
      [
        "Count words according to the destination",
        "Word counting is not simply a matter of splitting a string at spaces. Consider a headline containing a hyphenated adjective, a decimal number and a web address. Different editors may count each of these as one word or several tokens. Languages such as Chinese and Japanese do not consistently separate words with spaces, so a whitespace-based counter is particularly unsuitable for linguistic analysis. For a school assignment or publishing submission, use the destination's stated counting convention. If none is supplied, report the counter and convention used rather than presenting the result as universal. In a software application, define whether punctuation-only tokens count and whether headings, footnotes and captions belong in the total. Test these decisions using a short fixture whose expected count has been reviewed manually."
      ],
      [
        "Understand line endings in imported documents",
        "A Windows text file commonly uses carriage return followed by line feed, while Unix-style files commonly use a single line feed. A document with three lines and two line breaks can therefore have different byte and code-unit counts even when it looks identical in an editor. A final newline introduces another difference. Some line counters report the number of separators; others count the last empty line as a line. Before comparing exported text, establish whether line endings are part of the required format. If an API expects LF, normalize CRLF deliberately and verify the resulting text. Do not apply that transformation to data whose exact bytes must be preserved, such as signed messages or files used for checksum verification."
      ],
      [
        "Work through a multilingual database field",
        "Suppose an API accepts a maximum of 12 UTF-8 bytes for a short label. Twelve ASCII letters fit, but twelve occurrences of é in its precomposed form require 24 bytes. The label Café contains five UTF-8 bytes, while the same visible label written using a combining accent contains six. Adding an emoji can increase the byte count by four or more depending on the sequence. Use the Unicode inspector to identify the code points and a byte-aware encoder to measure the transmitted representation. If the application also imposes a visible-character limit, enforce the two rules independently. A user should receive a useful error explaining which limit was exceeded, not a generic invalid-input message. Test the server response because client-side validation can be bypassed or implemented differently."
      ],
      [
        "Truncate at an appropriate boundary",
        "A preview field may need to display the first 20 visible characters without damaging the underlying text. In JavaScript, slicing by string index can split a surrogate pair. Iterating over code points avoids that particular problem but may still split a combining sequence or a joined emoji. For a visual preview, a grapheme-aware segmenter such as Intl.Segmenter is more appropriate where supported. For a storage byte budget, accumulate complete segments while measuring their UTF-8 representation and stop before the next segment exceeds the budget. Decide whether an ellipsis counts toward the limit. Keep the full original value separately when the preview is only a display concern. Test empty strings, very short strings, combining marks and emoji sequences before releasing the truncation logic."
      ],
      [
        "Recognize invisible characters and meaningful spacing",
        "Text copied from a website, PDF or messaging application can contain nonbreaking spaces, zero-width characters and directional controls. These may explain why a search or exact comparison fails even though two strings appear identical. Inspect suspicious text before deleting anything. A nonbreaking space can be intentional in a formatted number, and a joiner may be necessary for correct rendering in some writing systems. A cleanup policy appropriate for a machine identifier may be inappropriate for a person's name. Use a text diff after any replacement and keep a copy of the original. For security-sensitive identifiers, follow the application's documented character policy rather than trying to remove every unfamiliar Unicode character."
      ],
      [
        "Decide when normalization is appropriate",
        "Unicode normalization can make canonically equivalent sequences comparable. NFC is often suitable for ordinary text comparison when both systems agree to use it. Compatibility normalization, such as NFKC, can also change distinctions between characters that have similar presentation or historical usage. That may be useful for a deliberately defined search index but undesirable for faithful document storage. Never normalize a password, signed payload or checksum input unless the relevant protocol explicitly requires that transformation. Test normalization using both a precomposed accent and a combining sequence. Compare the original and normalized values at the code-point level so that the effect is visible and reproducible."
      ],
      [
        "Build a repeatable quality check for a publishing form",
        "Start with a short ASCII title, then create versions containing an accented name, a joined emoji, a nonbreaking space and a trailing newline. Record the displayed count, UTF-8 byte count and server acceptance result for each case. Repeat the test when the form is updated or when its backend changes. For a title whose documented limit is 60 grapheme clusters, include samples containing exactly 59, 60 and 61 clusters. A display-width limit is different and depends on typography and layout. Check whether the interface prevents typing, reports a validation error or truncates the text. A useful interface explains the rule before submission and preserves the user's input when validation fails. For a content editor, verify that saving and reopening the draft does not unexpectedly change the representation."
      ],
      [
        "Use text tools without exposing private material",
        "Character inspection is often possible using a synthetic sample that reproduces the issue. Replace real customer names, account numbers and confidential text with invented values that retain the relevant accent, whitespace or emoji pattern. When processing sensitive text, review the tool's actual data handling and your organization's policy rather than assuming that a browser interface guarantees privacy. A local counter can help identify the counting rule, but the receiving application remains the authority on acceptance. Keep a small set of non-sensitive fixtures for future debugging so colleagues can reproduce the problem without exchanging production records."
      ],
      [
        "Frequently asked questions about text measurement",
        "Why does a word counter disagree with a document editor? The tools may tokenize hyphens, punctuation, URLs or multilingual text differently. Which result is correct? Use the metric required by the receiving system. Does an emoji always occupy four bytes? A single supplementary code point often uses four UTF-8 bytes, but a displayed emoji may consist of multiple code points. Can two identical-looking names have different lengths? Yes, canonical composition and invisible characters can change the underlying representation. Does removing whitespace always improve data quality? No, spaces and line breaks can carry meaning. Before submitting text, verify the applicable counting convention, inspect unusual characters and test the destination with a representative sample."
      ],
      [
        "Record the counting convention",
        "Include the counting method alongside validation results so another editor or developer can reproduce the same measurement."
      ],
      [
        "Confirm database length limits",
        "For database limits, confirm whether the schema measures bytes or characters before accepting multilingual input."
      ]
    ],
    "tools": [
      "text-counter",
      "unicode",
      "whitespace-cleaner",
      "text-diff",
      "word-frequency"
    ]
  },
  {
    "slug": "regex-test-cases",
    "title": "Build a regex test set before using a pattern",
    "category": "Development",
    "intro": "Use positive and negative examples to catch common regular expression mistakes.",
    "sections": [
      [
        "Define what should match",
        "For a fictional inventory code with two uppercase letters and three digits, start with AB123 as a positive example. Include A123, AB1234 and ab123 as negative examples."
      ],
      [
        "Check boundaries",
        "The pattern ^[A-Z]{2}[0-9]{3}$ expresses the basic shape. In engines where $ can match before a final newline, use a whole-string matching API or explicitly verify that the match consumes the entire input. Test leading spaces and trailing newlines separately because anchor behavior varies by engine and flags."
      ],
      [
        "Inspect escaping",
        "A pattern embedded in a programming language string may need additional escaping. Keep the regex syntax separate from the syntax of the surrounding JSON or source code."
      ],
      [
        "Test the production engine",
        "A browser tester is useful for JavaScript patterns, but other regex engines differ. Avoid patterns with excessive backtracking on untrusted input and enforce input size and execution limits where possible."
      ],
      [
        "Work through a structured product identifier",
        "Suppose a service requires identifiers such as AB-0042: two uppercase ASCII letters, a hyphen and four digits. Start with a pattern such as ^[A-Z]{2}-[0-9]{4}$ and test AB-0042, ZZ-0000, ab-0042, AB-42, AB-00420 and \" AB-0042\". Define whether a trailing newline should be rejected; some engines give the end anchor special behavior at the end of a line. The requirement is not automatically satisfied merely because a regex tester highlights the middle of a string. Check that the consuming code demands a whole match.\n\nIf the product owner later allows lowercase letters, change the requirement before adding a case-insensitive flag. Test examples with escaped hyphens, optional prefixes or Unicode letters only when they are relevant. Keep notes about the exact engine and flags; a pattern copied from a browser into a database or .NET service may behave differently."
      ],
      [
        "Keep performance and escaping tests separate",
        "A syntactically valid regular expression can still perform poorly on an adversarial or unusually long input. Test a small nonmatching sample first, cap input length in the receiving application, and be cautious with nested quantifiers. If the expression lives inside JSON, inspect the serialized string using a JSON escaper and parse it back to confirm the final pattern. Save fixture inputs and expected results alongside the source code. A good failure report includes the option flags, the sample value and whether the application expected a search, a replacement or a whole-string validation."
      ],
      [
        "Write the acceptance contract first",
        "A useful regular expression starts with a precise description of the input, not a collection of punctuation. Suppose a warehouse accepts a location code containing two uppercase ASCII letters, a hyphen and four ASCII digits. Decide whether surrounding whitespace is an error or whether the application deliberately trims it before validation. Decide whether lowercase letters are rejected or normalized. These decisions belong to the application contract. A regular expression cannot tell you whether a location actually exists in the warehouse database.\n\nRecord the expected behavior in a small fixture file. Include AA-0000 and ZX-9999 as valid values, and A-0000, AA-000, AA-00000 and AA_0000 as invalid values. Include an empty string and a missing value as separate cases. A missing value is not necessarily a string, so handle it before invoking the regex engine. This makes the validation behavior easier to explain to colleagues and prevents accidental changes when the pattern is revised."
      ],
      [
        "Use the browser tester deliberately",
        "Open the related Regex Tester and enter the location pattern. Use fictional values rather than customer records. Begin without optional flags, then inspect the match result for each fixture independently. If the interface displays highlighted matches, check that the highlighted span covers the intended input. A highlighted substring is not sufficient evidence of whole-value validation.\n\nTry a second exercise using a pattern that finds a sequence of digits inside a sentence. Enter Order 42 contains 3 items and inspect the matches. In this case, matching substrings is the intended behavior. A global search can return both 42 and 3, whereas a single search may return only the first match. The correct choice depends on the task. Keep extraction tests separate from validation tests, because the same sample can have different expected outcomes under those two operations. Record the flags beside the pattern so that another developer can reproduce the experiment."
      ],
      [
        "Compare JavaScript and .NET validation",
        "JavaScript and .NET both support regular expressions, but their syntax and runtime behavior are not identical. In JavaScript, a practical way to enforce a fixed-format location code is to check that the value is a string of length seven and then test /^[A-Z]{2}-[0-9]{4}$/. The explicit length check also rules out extra trailing characters for this particular ASCII format. Do not enable multiline mode for this rule. Avoid the global flag on a reusable validation expression because repeated calls to test can depend on lastIndex.\n\nIn .NET, the pattern \\A[A-Z]{2}-[0-9]{4}\\z uses absolute start and end anchors. In a C# verbatim string, backslashes in this expression can be written directly. A conventional C# string requires the appropriate escaping. Supply a finite regex timeout where the selected API supports it, and handle timeout exceptions as controlled failures. The timeout is an operational safeguard rather than proof that the expression is efficient. Run the same fixtures in the actual server runtime before deploying a rule developed in the browser."
      ],
      [
        "Investigate Unicode and invisible characters",
        "An ASCII digit range and a digit shorthand are not interchangeable in every engine. For a warehouse identifier that must contain ASCII digits, write the range [0-9] explicitly. Test a value containing fullwidth digits and another containing Arabic-Indic digits. Some regex engines treat those characters as digits when a shorthand class is used, while others have different defaults.\n\nWhitespace deserves its own fixtures. Test a normal space, a tab, a carriage return and a line feed. A nonbreaking space copied from a web page can be difficult to distinguish visually from an ordinary space. Use the related text counter to inspect supported length measurements and compare them with the actual runtime. JavaScript string length counts UTF-16 code units, which is not necessarily the number of visible characters. If the application accepts international names rather than ASCII identifiers, define its Unicode normalization and character policies explicitly. Do not reuse the warehouse rule for a person's name."
      ],
      [
        "Test capture groups and replacement output",
        "Consider a separate migration task in which a location code such as AB-0042 must be displayed as 0042/AB. A pattern with two capture groups, ([A-Z]{2})-([0-9]{4}), can identify the letter and number components. In common JavaScript and .NET replacement syntax, $2/$1 produces the desired arrangement. Verify the exact replacement syntax in the consuming library before applying it to a dataset.\n\nUse a sample containing two location codes to determine whether the operation should replace the first occurrence or all occurrences. Include text that does not contain a location code and confirm that it remains unchanged. If the input can contain malformed codes, establish whether those records should be rejected, left untouched or reported for manual review. Compare the complete output, not merely the number of matches. A successful match does not establish that a replacement preserved every unrelated character. Keep a copy of the original dataset and perform the first migration on disposable test records."
      ],
      [
        "Keep serialization and regex escaping distinct",
        "Suppose the expression must recognize a literal period. In regex syntax, a backslash before the period removes its usual wildcard meaning. If that expression is stored inside a JSON string, the backslash itself needs JSON escaping. A developer who copies the serialized representation directly into a regex tester may accidentally test a different expression from the one loaded by the application.\n\nUse the related JSON Escape utility to inspect a fictional pattern string. Serialize it, parse the JSON back in your application and compare the resulting string with the original pattern. Test the actual parsed value rather than counting backslashes in a screenshot. Apply the same approach to configuration files and database values. Each representation has its own escaping rules. When a user supplies a literal search term, prefer a literal string search if regex features are unnecessary; otherwise use the runtime's appropriate escaping mechanism instead of concatenating untrusted text into a pattern."
      ],
      [
        "Review performance before accepting untrusted input",
        "A regex can return correct results for small fixtures while consuming excessive resources on longer nonmatching strings. Patterns with ambiguous alternatives and nested repetitions deserve particular review in backtracking engines. Prefer simple bounded character classes for fixed-format identifiers. Establish an application input limit before matching, and use engine-supported timeouts or suitable nonbacktracking implementations where compatible.\n\nMeasure representative valid and invalid inputs in an isolated test environment. Increase test lengths conservatively and stop if execution becomes unexpectedly slow. Browser timing is not a substitute for server measurements because runtime implementations and hardware differ. Record the input length, engine version and observed behavior. A pattern that is fast on a developer workstation may still be unsuitable for a service handling many concurrent requests. Never run uncontrolled stress experiments against a production endpoint. If the rule becomes difficult to reason about, consider a straightforward parser or several independent validation checks instead of one complicated expression."
      ],
      [
        "Frequently asked questions and release checklist",
        "Why does a pattern work in the tester but fail in an application? Compare the engine, flags, string escaping and matching API. Does a match prove an identifier is valid? It proves only the conditions expressed by the pattern; database existence and authorization require separate checks. Should every validation rule use regex? No. Numeric ranges, calendar validity and structured business rules often benefit from dedicated parsers and explicit comparisons.\n\nBefore releasing the warehouse rule, run the accepted and rejected fixtures in the actual application. Verify missing input handling, maximum length, Unicode behavior and the exact normalization policy. Test extraction and replacement separately if the application uses them. Save the pattern, flags and expected results with the source code so that a later change can be reviewed against the original contract. The related MCKI tools help explore matching and representation, while automated tests in the deployed runtime provide the evidence needed for a reliable release."
      ]
    ],
    "tools": [
      "regex-tester",
      "json-escape",
      "text-counter"
    ]
  },
  {
    "slug": "web-image-delivery",
    "title": "Deliver responsive images with smaller downloads",
    "category": "Creative",
    "intro": "A decision workflow for photographs, transparent graphics and icons.",
    "sections": [
      [
        "Photographs",
        "Start with the dimensions needed by the page. Compare JPEG and WebP at the same dimensions and inspect gradients and faces for artifacts."
      ],
      [
        "Transparent graphics",
        "PNG can preserve transparency and sharp edges. Check whether the destination supports transparent WebP before changing formats."
      ],
      [
        "Icons and vector graphics",
        "SVG can scale cleanly when the source is genuinely vector-based. Converting a raster image into an SVG container does not automatically recreate vector detail. Treat untrusted SVG as potentially active content."
      ],
      [
        "Verify the delivered asset",
        "Inspect file dimensions, size and transparency. Test the actual page on a narrow screen and retain the original separately. A 200 KB image is not necessarily faster than a smaller image if its decoding cost or delivery path differs."
      ],
      [
        "Compare a realistic image budget",
        "Suppose a page has six thumbnails of 200 KB each. Together they transfer about 1.2 MB before scripts and fonts. Reducing each to 60 KB saves about 840 KB. Compare visual quality at the actual display dimensions and use responsive image sources rather than serving a large desktop image to every device."
      ],
      [
        "Plan image variants from a real layout",
        "Consider a card image displayed at 360 CSS pixels wide on a phone and 720 pixels on a desktop. A single 2400-pixel source may be far larger than either layout needs. Begin by creating a 720-pixel-wide version for the smaller high-density display, then compare a larger candidate for desktop use. Use the maximum-edge option in Image Converter to reduce a 1600 × 1200 source to 800 × 600 when that is sufficient; the aspect ratio is preserved. Different crops, such as a square thumbnail and a wide banner, should be treated as different compositions rather than stretched to fit.\n\nCompare exported JPEG and WebP at the same dimensions and inspect fine details at the actual display size. PNG is a useful comparison for transparent diagrams. Keep source images separate, label the variants by real dimensions and check the deployed image element rather than relying on the file name."
      ],
      [
        "Validate the resource used by the browser",
        "Open a representative page in the browser's network panel, disable cache for a controlled reload, and inspect the image response selected at desktop and mobile widths. Compare the displayed width against the intrinsic pixel width. Responsive markup can offer several candidate files without forcing every visitor to download the largest one. If important content is inside an image, provide equivalent accessible text. When comparing file formats, include the measured transferred bytes and visual outcome; a smaller encoded file that blurs labels or introduces unacceptable artifacts is not a successful optimization."
      ],
      [
        "Measure the layout before exporting",
        "Imagine a furniture catalogue with a wide feature photograph and a grid of product cards. On a narrow phone the cards occupy almost the entire content column, while on a desktop they share the available width. The feature photograph has a different layout from the cards. Exporting one large image for every placement ignores these differences and may waste bandwidth.\n\nInspect the rendered elements using browser developer tools at several viewport widths. Record the actual CSS width of each image slot rather than the width of the entire screen. A card inside a 1200 pixel container with three columns and two 24 pixel gaps has a theoretical width of 384 pixels before any additional padding. At a device pixel ratio of two, a source around 768 pixels wide is a reasonable candidate to evaluate. It is not a mandatory resolution: the content, available variants and acceptable visual quality influence the final decision. Keep a record of the layout assumptions so that future CSS changes can trigger a review of the image variants."
      ],
      [
        "Describe responsive candidates accurately",
        "HTML supports responsive raster image selection through srcset and sizes. For a card, an illustrative srcset might contain chair-480.webp 480w, chair-800.webp 800w and chair-1200.webp 1200w. Each width descriptor must match the actual intrinsic width of the corresponding file. With width descriptors, supply a sizes value reflecting the intended layout; it is not a CSS rule that resizes the image. A sizes value such as (max-width: 600px) 100vw, 384px describes an approximate slot width for a simple layout. Adjust that example to account for the actual page padding and breakpoints.\n\nThe browser uses these hints alongside its knowledge of the device and other conditions to select a resource. It is not guaranteed to select a particular file at every viewport width. Provide a valid src fallback and meaningful alternative text as appropriate. If the sizes attribute exaggerates the slot width, the browser may download a larger candidate than needed. Inspect the currentSrc property of the rendered image and the network request to see what was actually selected. Test a fresh navigation rather than relying entirely on resizing an existing page, because a browser may retain a previously downloaded larger candidate."
      ],
      [
        "Use art direction for different compositions",
        "Resolution switching is appropriate when each candidate shows the same composition at a different pixel width. Sometimes the design needs a different composition instead. A wide photograph showing an entire room may become unreadable on a narrow mobile banner because the important chair occupies only a small part of the frame. In that case, prepare a closer crop for the mobile layout rather than merely shrinking the desktop photograph.\n\nThe HTML picture element can provide source elements with media conditions for this kind of art direction. It can also offer alternative formats through type attributes. Keep the final img element as the fallback and provide appropriate alternative text there. Ensure the reserved layout proportions agree with the selected crop so the page does not jump when the image arrives. Test both compositions around the breakpoint, not only at the smallest and largest screen sizes. The image converter can prepare compatible raster formats from your selected source, but the decision about what belongs inside the crop remains an editorial and design task."
      ],
      [
        "Protect transparency and fine details",
        "A catalogue may include a transparent product cutout, a photograph and an installation diagram. They should not automatically share the same compression settings. For the cutout, inspect the edges against both white and dark backgrounds. An export with an unexpected opaque background may look acceptable in the editor yet fail when placed over the site's colored card.\n\nFor a diagram, inspect small labels and thin lines at the actual reading size. Lossy compression can introduce ringing around high contrast edges. Compare a lossless PNG or lossless WebP where supported with a lossy alternative, and keep the smallest version that meets the visual requirement. Use the Image Inspector to confirm the dimensions and available file information. If the diagram communicates measurements or instructions, provide equivalent text in the page so that readers can access the information without depending exclusively on the image. Compression is a means of improving delivery, not a reason to remove essential information."
      ],
      [
        "Prepare icons and favicons separately",
        "A favicon appears in a different context from a product photograph. It must remain recognizable in a very small area and may be displayed against different browser themes. Start with a simple mark, inspect it at small dimensions and use the related Favicon Generator to prepare supported outputs. Check the generated files and the actual link declarations in the deployed page. Browser and operating system requirements vary, so do not assume that one export automatically covers every installation or shortcut context.\n\nFor interface icons, a trusted SVG source can preserve crisp vector edges across sizes. A raster photograph embedded inside an SVG remains raster content and does not gain genuine vector detail. Use the SVG Converter only for supported conversions and verify the resulting file. SVG may contain active or externally referenced content depending on its construction and embedding context. Treat third-party SVG files as untrusted input and apply an appropriate sanitization and serving policy before allowing uploads or inline embedding."
      ],
      [
        "Prioritize the first visible image",
        "The main feature image may be the largest visible content element during page loading. If it is important to the initial viewport, avoid automatically applying lazy loading to it. Ensure the browser can discover its source promptly in the HTML. Consider fetchpriority high for a genuinely critical image after measuring the page, rather than assigning high priority to every asset.\n\nImages farther down a long catalogue can often use native lazy loading so that the browser does not need to request all of them immediately. Reserve their layout space with width and height attributes or an appropriate aspect ratio. This helps reduce layout movement when images arrive. Check that the loading strategy still works when visitors scroll quickly or navigate directly to a lower section. A page can have small images yet feel slow if the critical asset is discovered late, the server responds slowly or scripts block rendering. Evaluate the whole loading sequence rather than judging optimization from file sizes alone."
      ],
      [
        "Compare transfer savings with measured behavior",
        "Suppose the catalogue originally sends a 900 KB feature image and six 200 KB thumbnails. The combined image payload is 2100 KB using decimal units. A revised mobile layout selects a 240 KB feature image and six 60 KB thumbnails, giving a total of 600 KB if all seven are requested. The difference is 1500 KB, or approximately 71.4 percent of the original image payload. These numbers are illustrative, not measured results from MCKI.\n\nOpen the browser network panel and perform controlled reloads with caching disabled. Compare the requested URLs, response sizes, timing and selected variants. Repeat with caching enabled to understand returning visits. Check whether the server sends the correct media type and whether the cache policy fits the asset update strategy. Versioned filenames can support long cache lifetimes when changes produce new URLs. Do not claim a particular improvement in Largest Contentful Paint from the byte calculation alone. Network latency, decoding, resource priority and rendering also contribute to the measured experience."
      ],
      [
        "Troubleshoot the deployed page",
        "If a mobile browser downloads the desktop image, inspect the actual sizes declaration, candidate descriptors and CSS slot width. If the image appears blurry, compare its intrinsic width with the displayed width and device pixel ratio. Check whether an earlier processing step enlarged a low resolution source. If a transparent asset shows a solid background, inspect the exported alpha channel and the destination format rather than changing CSS at random.\n\nA missing image may instead be caused by a broken path, filename capitalization, deployment configuration or an unsupported response. Open the network request and verify the HTTP status and content type. Test the production build because a development server can resolve assets differently. Keep a small inventory of the original files, generated variants and pages that use them. When replacing an image, regenerate the relevant candidates together so that visitors do not see inconsistent versions at different viewport widths."
      ],
      [
        "Frequently asked questions and acceptance checks",
        "Is WebP always the smallest choice? No. Compare equivalent dimensions and acceptable visual quality. Does srcset automatically make every page fast? No. Correct slot hints, delivery configuration and resource priority still matter. Should all images be lazy loaded? No. Important initial viewport images generally need prompt discovery. Does increasing pixel dimensions restore missing detail? No. Upscaling cannot reliably recover information absent from the source.\n\nBefore publishing, verify each candidate's intrinsic dimensions, visual quality, transparency where required and actual selection on representative devices. Check the initial viewport, a scrolled view and the page with a slower connection. Confirm that informative images have suitable alternative text and that decorative images do not create unnecessary announcements. MCKI's image tools support asset preparation and inspection; browser measurements and deployment tests establish whether the resulting page actually delivers those assets effectively."
      ]
    ],
    "tools": [
      "image-converter",
      "image-inspector",
      "svg-converter",
      "favicon-generator",
      "image-compressor"
    ]
  },
  {
    "slug": "http-url-debugging",
    "title": "Diagnose a broken URL or HTTP response",
    "category": "Development",
    "intro": "Separate URL construction problems from server response and content-type issues.",
    "sections": [
      [
        "Inspect the address",
        "Use https://example.com/search?q=red%20shoes as a fictional sample. Separate the scheme, host, path and query value before changing any part."
      ],
      [
        "Check the response status",
        "A 404 indicates that the server did not find the requested resource or is unwilling to disclose it. A 401 generally indicates missing or invalid authentication. Neither status alone identifies the underlying application bug."
      ],
      [
        "Inspect the media type",
        "A JSON client receiving HTML may be seeing a login page, proxy error or fallback route. Inspect the response headers and body in your own development environment."
      ],
      [
        "Protect request data",
        "Remove credentials and private query values from diagnostic examples. URL encoding changes representation, not confidentiality. Never publish a live authorization header."
      ],
      [
        "Inspect the query before decoding",
        "In https://example.com/search?q=a%2Bb&tag=x&tag=y, the query contains a literal plus in q and two tag values. A parser that converts repeated keys to a single value loses information. Decode each component once, not the entire URL before splitting it. Never paste signed URLs or credentials into public debugging tools."
      ],
      [
        "Separate encoding from request routing",
        "Consider https://example.com/search?q=a%26b&lang=en. The encoded ampersand belongs inside the q value, while the unencoded ampersand separates parameters. Decoding the whole URL before parsing can change its meaning. Parse the URL first, then inspect each parameter value. For a failed request, distinguish a redirect from an authentication error or server error, and compare the expected content type with the actual response. Remove tokens and personal identifiers before sharing a diagnostic example."
      ],
      [
        "Trace a fictional search request from input to response",
        "Imagine that a search form submits the literal search term \"red shoes & bags\". If the raw value is appended directly to a query string, the ampersand may be interpreted as another parameter separator. Use the URL encoder on the parameter value, then inspect the resulting address using the URL parser. Check that the server receives one search value rather than a stray field. Encoding the entire address would also encode syntax such as the colon and slashes, which is not what a query builder needs.\n\nNext compare a successful response with a failing fixture. Write down the expected media type, status class and response shape. An HTML error document may carry text containing a colon, but that does not make it part of the HTTP header block. Paste complete synthetic response headers into the analyzer, leaving the blank line between headers and body intact. Use a fabricated Authorization value rather than real credentials."
      ],
      [
        "Separate the layers of diagnosis",
        "If the URL is correct but the browser cannot read the response, investigate the actual server and browser policy rather than adding arbitrary encodings. A redirect changes the destination; an authorization failure requires the correct access policy; an incorrect Content-Type may affect how the client interprets the response. The status-code reference explains the expected meaning of a status, not whether an API behaves correctly. Save the sanitized request, the relevant response headers and a tiny body sample so another developer can reproduce the same failure without seeing private data."
      ],
      [
        "Establish a reproducible baseline",
        "Before changing a URL, identify a request that works and a request that fails. Use the same test account, environment and application version where possible. For example, a product listing might work at /api/products but fail at /api/products/42. Record the method, origin, path, query parameters and expected result for both requests. A comparison is more useful than a screenshot of a generic error message because it narrows the variables. If the failure occurs only in production, avoid repeatedly submitting requests that create orders or modify records. Reproduce the behavior with a read-only endpoint or a controlled staging fixture. Record the time of the failure so an authorized administrator can correlate it with server logs. A URL parser can explain the address structure, but it cannot establish whether the destination is reachable or the account has permission."
      ],
      [
        "Understand absolute and relative addresses",
        "An absolute address includes a scheme and authority, whereas a relative reference depends on a base address. Suppose a document is served from https://example.com/docs/start/ and contains a link to help. The browser resolves it under /docs/start/. A reference beginning with /help instead starts at the origin root. Removing the trailing slash from the base can change the resolution again because the last segment is treated as a file-like component. When a link works locally but fails after deployment under a subdirectory, compare the actual resolved request with the intended route. Check whether the application sets a base URL and whether the hosting configuration rewrites routes. Do not assume that adding a leading slash is always correct. A fragment such as #examples normally stays in the browser and is not sent as part of the HTTP request."
      ],
      [
        "Check query serialization with representative values",
        "Create a small table of inputs that includes an empty string, a space, a literal plus sign, a percent sign, an ampersand and a non-ASCII word. For each value, record what the server is supposed to receive. A form-style query decoder commonly interprets an unescaped plus as a space, whereas %2B represents a literal plus. An encoded percent sign is %25. If a value has already been encoded, passing it through another encoder can turn %20 into %2520. Compare the serialized address with the decoded parameters using the URL tools. Include repeated keys and distinguish an absent parameter from a present parameter with an empty value. Different frameworks may assign different meanings to these cases. The acceptance test is not simply that the URL looks tidy: the receiving application must recover the intended values without losing their order or multiplicity when those properties matter."
      ],
      [
        "Interpret status codes in context",
        "Use the HTTP status reference to distinguish the broad response classes before investigating a particular failure. A 200 response can still contain an application-level error or an unexpected document. A 201 commonly accompanies resource creation, while a 204 has no response content to parse. A 400 suggests that the server considers the request invalid; a 403 indicates refusal to fulfill it, and a 405 indicates that the method is not supported for the target resource. A 429 signals rate limiting and may include Retry-After. A 502 or 504 may originate from a gateway rather than the application itself. Record the exact status and any relevant sanitized headers instead of treating every non-success response as a network outage. Do not automatically retry a request that changes state without checking its idempotency semantics or a supported idempotency key: the original operation might already have succeeded despite a lost response."
      ],
      [
        "Follow redirects without losing the original evidence",
        "A browser can follow redirects automatically, leaving the final page visible while concealing the initial response from casual inspection. Enable the network panel's preserve-log option and inspect each hop. A 301 or 302 can lead some clients to change a POST into a GET, while 307 and 308 preserve the method. A 303 directs the client to retrieve another resource, typically using GET. Compare the Location header, destination origin and final status. For example, an API request redirected to a sign-in page may end with status 200 and an HTML body even though the API operation did not succeed. Check whether the redirect is expected and whether the client should follow it. Never forward authentication credentials to an unrelated origin merely to make a redirected request work. Investigate repeated redirects by comparing the scheme, host and path at each hop."
      ],
      [
        "Distinguish HTTP failures from browser restrictions",
        "A request may succeed when sent from a server-side client but fail when JavaScript attempts to read it in a browser. Cross-origin resource sharing is enforced by browsers and depends on the requesting origin and the response headers. Some requests require a preflight OPTIONS request before the actual operation. Inspect both requests in developer tools and compare the allowed origin, methods and headers with the intended policy. Credentialed cross-origin requests require particular care; a wildcard allowed origin is not a valid substitute for an explicit origin in that situation. Do not disable browser security as a production fix. Mixed-content restrictions, certificate failures and content security policies can also prevent a request from completing or being used. The absence of an HTTP status may mean that the failure occurred before an HTTP response was available to the application."
      ],
      [
        "Inspect headers and content independently",
        "A Content-Type header describes the representation of a message, whereas Accept communicates the client's preferences. Content-Encoding describes a transformation such as compression and is not interchangeable with the media type. Use the MIME type reference to understand unfamiliar values, including application/problem+json for structured error details. If a client expects JSON, inspect a small sanitized body sample before attempting to parse it. A header claiming JSON does not prove that the body is valid. Conversely, a text response can be perfectly legitimate for an endpoint designed to return plain text. When examining raw HTTP response fixtures, preserve the boundary between headers and body. Header names are case insensitive, and repeated fields may require field-specific interpretation. In particular, do not blindly combine Set-Cookie fields into a comma-separated string. Avoid publishing cookies, authentication challenges containing private details, or internal infrastructure identifiers."
      ],
      [
        "Investigate stale responses and intermittent failures",
        "When a corrected URL still appears to return old information, inspect caching behavior rather than repeatedly editing the query string. Compare Cache-Control, Age, ETag and Last-Modified when present. A 304 response tells a conditional client to reuse its stored representation and does not supply a fresh response body. Check whether the browser, a service worker, a reverse proxy or a content delivery network is serving cached data. Use a controlled test with caching disabled in developer tools and compare the results. For intermittent errors, record a few representative timestamps, response statuses and durations without creating excessive traffic. An authorized operator can then compare these observations with deployment events or upstream health metrics. Avoid adding random cache-busting parameters permanently: they can undermine useful caching and conceal an incorrect cache policy."
      ],
      [
        "Use authentication tools only with fictional credentials",
        "HTTP Basic authentication represents a username and password using Base64; it does not encrypt them. Use the Basic Auth tool only with invented values when learning how an authorization header is formed. Real credentials should be managed through an approved secret store and transmitted over appropriately validated HTTPS connections. A 401 response may include a WWW-Authenticate challenge that helps identify the expected authentication scheme. A valid credential does not guarantee authorization to every resource, and a 403 response should not be treated as an invitation to bypass access controls. If a token appears in a URL, remember that addresses can be recorded in logs, browser history and other systems. Replace sensitive values with placeholders before creating a support ticket. If a real credential has already been exposed, follow the organization's rotation and incident procedures."
      ],
      [
        "Build a regression checklist for the repaired request",
        "After correcting the failure, test the ordinary request, an empty query, a value containing reserved characters, a repeated parameter and a deliberately invalid input. Verify the resolved destination and method, the status, the response media type and the application-level result for each case. Include a redirect fixture and an HTML error fixture if the client normally consumes JSON. Where authentication is required, test an authorized request and a controlled unauthorized request using test accounts. Record expected outcomes before running the checks so that a changed result is visible. Keep the smallest useful fixtures in the project test suite and document which assumptions depend on the server framework. MCKI's URL parser, encoder, parameter tools, HTTP status reference and MIME type reference help inspect individual pieces of this workflow. They do not replace integration tests, server logs or browser policy checks. The repair is complete when the original failure is reproducibly resolved and the neighboring cases still behave as intended."
      ]
    ],
    "tools": [
      "url-parser",
      "url-encoder",
      "url-params",
      "http-status",
      "mime-type",
      "basic-auth"
    ]
  },
  {
    "slug": "pdf-export-verification",
    "title": "Verify exported PDF page order, text and orientation",
    "category": "Documents",
    "intro": "Check page count, orientation, searchable text and visual quality before distributing a document.",
    "sections": [
      [
        "Record the expected result",
        "If a six-page document loses two pages, expect four pages. Write down the intended order before editing."
      ],
      [
        "Inspect every page",
        "Open the exported file in another viewer. Check rotation, cropping, page numbers and whether any watermark obscures text."
      ],
      [
        "Distinguish images from text",
        "A scanned page can look readable while containing no searchable text. Text extraction is not the same as optical character recognition."
      ],
      [
        "Check sensitive information",
        "A visible rectangle or watermark does not necessarily remove underlying text. Use a dedicated redaction workflow for confidential material and verify the result. Editing may invalidate digital signatures."
      ],
      [
        "Use a reproducible page checklist",
        "For a fictional five-page document, extract pages 2 and 4 and verify that the result contains exactly two pages in that order. Check the visible page labels separately from physical page numbers. Search for a known phrase, inspect orientation and open the exported file in a second viewer before submitting it."
      ],
      [
        "Check a mixed-document export",
        "For a three-page report followed by a two-page attachment, expect five pages. Verify the transition between pages three and four, inspect the smallest labels at normal zoom and test text selection where the source contained searchable text. A scanned page may remain an image without searchable text. If a recipient requires accessible tagged PDF or valid digital signatures, verify those properties separately; successful opening and a correct page count do not establish either."
      ],
      [
        "Check a mixed-page document with an explicit inventory",
        "Create a three-page test document using an upright cover, a landscape table and a portrait appendix. Before making changes, write down the expected page sequence and which pages contain selectable text. If the second page has a rotation setting, distinguish its stored media-box width and height from its apparent display orientation. Open the PDF Inspector and export the page-level JSON report. Inspect the page numbers, width and height in points, rotation and calculated display orientation. The report describes media-box geometry; other PDF boxes or viewer settings can affect the visible crop.\n\nAfter organizing the pages, open the downloaded file separately and compare the new page count with the expected result. A successful export message is not enough: check the first and last page and the content around each place where documents were joined. If printed page numbers were added, compare them with the viewer's page index; they may deliberately differ."
      ],
      [
        "Record failures and re-check the original",
        "If a page looks blank or clipped, reopen the original at the same zoom and compare it with the exported page image. Check whether the issue belongs to the source or the transformation. When text extraction returns an empty result, inspect whether the source is an image-only scan rather than assuming content was removed. Review sensitive information on the page and in editable document properties. PDF editing is not secure redaction, and an image-only preview is not proof that underlying text is gone. Keep the source and output separate until the recipient's requirements have been confirmed."
      ],
      [
        "Define a delivery specification before opening the editor",
        "A PDF is often the final handoff between people who use different applications, operating systems and printers. Start by asking what the recipient actually needs. A document intended for reading on a phone has different requirements from an architectural drawing intended for printing at its original scale. A submission portal may impose a file size limit, require a particular page size or reject encrypted documents. Write these requirements down before changing the source. Record the original filename, revision, page count and intended destination. For a report with appendices, identify each appendix by its heading rather than relying only on a page number. This creates an independent reference against which the exported file can be judged. Do not overwrite the source during experimentation. Use a separate working filename and reserve the final filename for the verified deliverable. This simple separation prevents a failed operation from becoming the only available copy of an important document."
      ],
      [
        "Build a page manifest for complicated jobs",
        "Suppose a training manual contains a cover, two introductory pages, eight lesson pages and three appendices. The intended delivery excludes the second introductory page and places the last appendix before the first. Write a manifest listing each output position, source position and identifying heading. The expected count is thirteen rather than fourteen. Check that each required source page appears exactly once unless duplication is intentional. A page with a printed number of one might actually occupy the fourth position in the file, so use physical positions when selecting pages. After exporting, read the headings in manifest order and compare the transition between adjacent pages. This is particularly valuable when several source files contain similar templates. A duplicate invoice page can be difficult to detect visually if the invoice numbers are small. Record those distinguishing identifiers in the manifest rather than relying on thumbnail appearance alone."
      ],
      [
        "Understand page geometry and rotation",
        "PDF pages can contain several rectangular boundaries. The media box describes the underlying page extent, while the crop box may restrict what a viewer displays. Print workflows can also use trim and bleed boxes. A page can have portrait dimensions but display in landscape because of its rotation setting. These are separate properties, and correcting one does not necessarily correct the others. Compare the original and output in the PDF Inspector, then inspect the visible edges in a viewer. For a wide spreadsheet, look at the rightmost column and the bottom row rather than just the title. For a scanned certificate, check stamps near the corners. If the document is intended for printing, use print preview at the requested scale. Automatic fit settings can conceal an unexpected page size by shrinking the content. A successful screen preview therefore does not prove that a printed copy will have the correct dimensions."
      ],
      [
        "Verify searchability and reading order",
        "Search for a distinctive phrase near the beginning, middle and end of the document. Select a short paragraph and paste it into a plain text editor. Compare the pasted text with the visible text, paying attention to accented letters, ligatures and punctuation. Some PDFs display correctly because they contain embedded glyphs but extract incorrectly because character mappings are incomplete. Multi-column layouts may extract words in an order that differs from the visual reading order. Tables can lose their row and column relationships when converted to plain text. Treat extraction as a diagnostic rather than a guarantee of accessibility. For a scanned page, a text extraction tool may return nothing even though the image is perfectly readable. If searchable scans are a requirement, use a suitable optical character recognition workflow and review the recognized text against the source. Names, dates and reference numbers deserve particular attention because small recognition errors can change their meaning."
      ],
      [
        "Review visual quality at practical zoom levels",
        "Begin with a fit-page view to identify missing content, unexpected blank pages and inconsistent margins. Then inspect representative pages at normal reading size and zoom in on fine details such as footnotes, diagrams and thin table borders. A page converted into a low resolution image may look acceptable as a thumbnail but become difficult to read when enlarged. Conversely, vector text can remain sharp at high zoom without requiring a large raster image. Compare screenshots of the same area in the source and output when a difference is difficult to describe. Pay special attention to pages that originally contained transparency, unusual fonts or layered artwork. Open the output in another independent PDF viewer to catch rendering differences. If a defect appears in both viewers, investigate the file itself; if it appears in only one, record the viewer and version before deciding whether the intended audience will be affected."
      ],
      [
        "Check numbering, watermarks and annotations",
        "When adding page numbers, decide whether the cover should remain unnumbered and whether appendices should use a separate numbering scheme. Compare the first numbered page and the last page with the requested convention. Check that numbers do not overlap existing footers or content on pages with smaller dimensions. Watermarks should remain legible without obscuring the information underneath. Test a page containing a dense table as well as a mostly empty page because the same opacity can produce different practical results. Comments, highlights and form fields may behave differently after a transformation. If the recipient needs editable form fields, fill a fictional sample field, save the file and reopen it to verify persistence. If the recipient needs a static copy, check whether annotations are visible in the final rendering. Do not assume that an annotation visible in one viewer will appear in another viewer or on paper."
      ],
      [
        "Separate confidentiality from presentation",
        "A black rectangle drawn over a name is a presentation change, not necessarily removal of the name. The underlying text, image or annotation may remain accessible through extraction or editing. Confidential documents require a dedicated redaction process that removes the protected content and any relevant hidden information. Review document properties, attachments, comments and form values as well as visible pages. Use a fictional test document to understand how a particular workflow behaves before handling real confidential records. If a document contains a digital signature, changing its pages can invalidate that signature or alter the validation status. Keep the signed original intact and ask the receiving organization whether a modified unsigned copy is acceptable. Password protection, permission flags and redaction serve different purposes. Permission flags are not a reliable confidentiality boundary, and text extraction alone cannot verify removal of images, annotations, attachments or earlier document revisions. Do not infer that a document is safe to distribute merely because copying text is disabled in one viewer. Follow the applicable organizational policy for handling sensitive files."
      ],
      [
        "Investigate file size without sacrificing usability",
        "Record the original and exported file sizes and identify the likely source of a large change. A document containing photographs may be dominated by image data, while a text report may contain embedded fonts and vector graphics. Repeatedly converting pages to images can increase size or reduce quality depending on resolution and compression. If a portal accepts a maximum of ten megabytes, aim for a reasonable margin below that limit rather than an output that barely passes. Compare representative photographs and small text after any compression step. A document with fewer pages can still become larger if its content is rasterized or resources are duplicated. Do not judge correctness from size alone. If a size reduction is necessary, retain a high quality master and create a separate delivery version. Confirm that the smaller version still satisfies searchability, accessibility and printing requirements where those requirements apply."
      ],
      [
        "Use a final acceptance record",
        "For a practical release exercise, prepare a fictional report with a cover, landscape chart, searchable text page and scanned attachment. Remove the cover, rotate the chart only if needed and add page numbers to the resulting three pages. Record the expected order and compare the actual page count. Search for a phrase on the text page, inspect the scan visually and confirm that the chart remains readable. Open the result in a second viewer and check print preview. Record each check as passed, failed or not applicable, with a short explanation for failures. A failed check should lead to a new export from the preserved source rather than repeated uncontrolled changes to the delivery copy. Keep the accepted output together with its manifest and revision identifier. This provides a reproducible basis for later corrections and helps another reviewer understand exactly what was verified, without claiming that unrelated properties such as archival conformance were tested."
      ]
    ],
    "tools": [
      "pdf-organize",
      "pdf-page-number",
      "pdf-watermark",
      "pdf-extract-text",
      "pdf-info",
      "pdf-to-images"
    ]
  },
  {
    "slug": "configuration-conversion",
    "title": "Convert configuration files without changing their meaning",
    "category": "Development",
    "intro": "A migration checklist for XML, YAML, TOML and properties files.",
    "sections": [
      [
        "Preserve types",
        "A quoted postal code such as '00123' must remain a string. Compare Boolean, null and numeric values after conversion; a parser may interpret unquoted values differently."
      ],
      [
        "Check structure",
        "XML attributes and repeated elements need explicit mapping to JSON. Dotted properties keys may represent nested settings or literal names depending on the application."
      ],
      [
        "Test the consumer",
        "Convert a fictional configuration, load it in the target application and compare effective settings. Generated code types are a starting point, not a complete validation contract."
      ],
      [
        "Try a configuration round trip",
        "Start with JSON containing a string port value of \"080\", a Boolean false and an array of two hostnames. Convert it to YAML and back. Compare types as well as values: a port identifier stored as text must not become the number 80. Repeat with a nested object and an empty array."
      ],
      [
        "Know what cannot round-trip",
        "Comments, anchors, formatting and ordering may not survive conversion. YAML scalar resolution also differs between versions and schemas; test values such as yes, on and quoted numeric identifiers with the actual target parser. Properties files also lack a universal representation for nested arrays. Agree on a mapping convention before converting a production configuration. Keep the original file and validate the output using the parser that your application actually uses."
      ],
      [
        "Test ambiguous scalar values",
        "A configuration containing a string identifier 001, a Boolean false and a null value should retain their intended types after conversion. Quote strings when the target syntax would otherwise interpret them as numbers or special values. Comments and formatting may be lost even when the data structure survives."
      ],
      [
        "Make the target parser part of the test",
        "A configuration file might contain an identifier \"0007\", a Boolean true and a string \"true\". In an application they may have different meanings even when they look similar in a settings screen. Start with a fictional nested configuration containing those values, a list of ports and a missing optional setting. Convert it to the desired format, then convert it back. Format the JSON results before comparing them so whitespace does not distract from types and structure.\n\nDo not assume that every feature has an equivalent representation. An XML element may carry both text and attributes; a YAML document may contain an alias; a properties file may store a flattened name rather than a nested object. Decide how each is represented in the target consumer instead of treating a conversion as a semantic guarantee. If the application expects environment variables to override particular values, verify that behavior separately using an isolated service instance."
      ],
      [
        "Create a deployment-safe configuration fixture",
        "Use a small test file whose expected output can be stored alongside version-controlled code. Include one valid configuration, one intentionally malformed input and one input that is syntactically valid but has a wrong type. Confirm that the parser rejects the second case and that application-level validation catches the third. Avoid pasting database connection strings or service tokens into a converter when placeholders reproduce the same structure. Keep the original file, run the target application's configuration tests, then review the exact diff before releasing the converted file."
      ],
      [
        "Inventory the configuration contract",
        "Configuration conversion is a migration between data models, not simply a change of punctuation. Begin by identifying the application that consumes the file, its parser version and any documented schema. Record required keys, optional keys, default values and the meaning of empty values. A missing timeout may cause an application to use a default, whereas a timeout explicitly set to zero might disable waiting or trigger immediate failure. The distinction depends on the consumer. Make a small inventory of representative settings and their expected effective values before converting anything. Separate application settings from deployment secrets and replace credentials with fictional placeholders in test fixtures. Keep the original configuration under appropriate access controls. If the migration involves multiple environments, identify which values are shared and which are overridden in development, staging and production. This prevents a syntactically successful conversion from accidentally replacing an environment-specific setting with a generic example."
      ],
      [
        "Distinguish scalar types and numeric precision",
        "A string containing digits is not necessarily a number. Account identifiers, postal codes and version labels can require leading zeros. Boolean values also differ from strings containing the words true and false. A configuration parser may accept a string where a number is expected and silently coerce it, but another parser may reject the same value. Include both cases in your test fixture. Large integers deserve special attention when the conversion passes through JavaScript numbers, which cannot represent every integer above the safe integer range exactly. Decimal values can also be rounded by binary floating point representation. If exact decimal precision matters, follow the target application's documented representation rather than converting blindly. Compare the parsed values and their types after conversion. For a version such as 1.10, preserve the string when the application treats it as a version label; numeric conversion would remove information that the application may need."
      ],
      [
        "Handle YAML features deliberately",
        "YAML supports more than the basic object, array and scalar model commonly used in JSON. Anchors and aliases can express shared values, while tags may convey additional type information. A conversion can expand aliases into repeated structures and lose the original relationship between those structures. Different YAML parsers and schema versions may interpret unquoted words differently. Quote ambiguous strings and test with the actual parser used in deployment. Multiline strings also require attention: literal and folded styles can produce different newline behavior. Include a fictional message with two lines and a trailing newline in the fixture, then compare the resulting string character by character. Reject or investigate duplicate mapping keys rather than relying on whichever value a particular parser happens to retain. Avoid loading untrusted YAML with a parser mode that constructs arbitrary application objects. A safe data-only parsing mode is generally preferable for configuration inspection."
      ],
      [
        "Map XML structure explicitly",
        "XML elements can contain attributes, text, child elements and namespace-qualified names. JSON objects do not have a universal convention for representing all these features. For example, an element named server with an id attribute and a hostname as text could be represented by an object containing separate attribute and text properties. Another converter might use a different naming convention. Repeated elements need a consistent array representation even when only one instance exists in a particular file. Mixed content, where text appears before and after child elements, requires a model that preserves ordering if that ordering matters. Namespace prefixes can change without changing the expanded name, so compare namespace identifiers as well as visible prefixes. For untrusted XML, use parser settings that prevent unwanted external entity resolution. Before migrating a real file, write down the expected mapping and test it with the target application rather than assuming that a visually plausible JSON object preserves the original meaning."
      ],
      [
        "Account for TOML and properties limitations",
        "TOML distinguishes several date and time types from ordinary strings and provides syntax for tables and arrays of tables. JSON has no native date type, so a conversion may represent these values as strings. Check whether the target parser reconstructs the intended type and whether timezone information is preserved. Properties files often represent settings as text values associated with keys. A dotted key might be interpreted as a nested path by one framework and a literal key by another. Escaped separators, backslashes and continuation lines can also change the parsed value. Test a Windows-style path and a value containing an equals sign using fictional examples. If nested lists must be flattened into properties, agree on the index notation and escaping rules before generating the file. A reverse conversion cannot reliably infer structure when the flattened representation does not uniquely encode it. Document any intentional loss rather than presenting the conversion as fully reversible."
      ],
      [
        "Compare parsed structures instead of formatting",
        "A useful comparison starts by parsing the original and converted configurations into a representation that reflects the intended contract. Compare object keys, scalar types, array lengths and array order. Object key ordering may be irrelevant to the consumer, but array ordering often determines priority or processing sequence. Do not sort arrays merely to make a diff look cleaner. A round trip can help reveal lost values, but it is not sufficient by itself: two conversions might share the same incorrect assumption. Compare both results with an independently written expected fixture. Include empty arrays, empty objects, null values and missing keys. If the target format cannot represent one of these directly, decide whether the application requires an explicit alternative. Record that decision in the migration notes. Use a text diff as a secondary review to catch unexpected changes in comments, paths or formatting that could matter to maintainers."
      ],
      [
        "Test precedence and environment overrides",
        "Many applications assemble their effective configuration from several sources. A base file may be overridden by an environment-specific file, command line arguments or environment variables. The precedence rules belong to the application, not the file format. Build a test in which the base configuration specifies one fictional hostname and an environment override specifies another. Start an isolated instance and verify which hostname becomes effective without contacting a real service. Repeat with a Boolean setting and an empty override if the framework supports one. Pay attention to naming conventions for nested environment variables; some frameworks translate separators into hierarchical keys. A converted file that parses correctly can still behave differently if its filename, location or key casing changes how the framework loads it. Check startup logs for warnings about unknown keys or deprecated options, but avoid logging actual secret values. Verify behavior through safe diagnostics or controlled tests."
      ],
      [
        "Create a validation matrix",
        "Prepare at least one valid fixture and several intentionally invalid fixtures. A malformed document should fail parsing. A syntactically valid document with an incorrect type should fail schema or application validation if the contract requires that type. A document missing a required setting should produce a clear failure rather than silently connecting to an unintended default service. Include a boundary value such as the maximum permitted retry count and a value just outside that boundary. Test an unknown property to determine whether the application rejects it or ignores it. Generated code definitions can help describe the shape of the configuration, but they do not automatically enforce all business rules at runtime. Run the validation matrix against the same application version intended for deployment. Record the expected and observed outcomes so a later parser upgrade can be checked against the same cases. This is more useful than relying on a single successful conversion of a happy-path example."
      ],
      [
        "Release the migration with a rollback plan",
        "Keep the original and converted files as distinct artifacts until the new configuration has passed its tests. Review the version control diff for unexpected changes, including removed comments that explain operational decisions. Store secret placeholders in examples and obtain real secrets through the established deployment mechanism. In staging, start the application with the converted file and verify representative behavior such as retry handling, feature flags and endpoint selection using controlled dependencies. Record the application version and parser version used for verification. If production deployment is appropriate, follow the existing release process and retain a known working configuration for rollback. A successful startup is only one acceptance criterion; some settings are used later during scheduled jobs or unusual requests. Include those paths in testing where feasible. After deployment, monitor relevant errors and operational behavior without exposing configuration secrets. Remove the old format only when the team has confirmed that no remaining consumer depends on it."
      ]
    ],
    "tools": [
      "xml-json",
      "yaml-json",
      "toml-json",
      "properties-yaml",
      "json-to-code"
    ]
  },
  {
    "slug": "text-cleanup-workflow",
    "title": "Clean text for publishing without losing meaning",
    "category": "Writing",
    "intro": "Prepare lists, headings and reusable text for a publishing workflow.",
    "sections": [
      [
        "Keep a source copy",
        "Preserve original capitalization of names and identifiers. Sort a duplicate list rather than overwriting the original when order matters."
      ],
      [
        "Prepare structured output",
        "For a table containing a literal pipe, check how the Markdown renderer handles escaping. Review generated HTML before publishing, particularly if input comes from other users."
      ],
      [
        "Verify the destination",
        "Test a heading such as Quarterly Report in the slug generator, check for collisions, and keep existing published URLs stable. Open résumé exports in a separate viewer to inspect page breaks."
      ],
      [
        "Decide what counts as a duplicate",
        "Consider three lines: Alice, alice, and Alice followed by a space. Exact deduplication treats them as different. Trimming first removes the trailing-space distinction, while lowercasing also merges the first two. Choose the sequence deliberately; case may be meaningful in identifiers, filenames and source code."
      ],
      [
        "A reproducible cleanup example",
        "Start with four lines: Alpha, beta, Alpha, and Beta. Exact deduplication retains three distinct lines; case-insensitive deduplication retains two if the first spelling is preserved. Decide which behavior the destination requires before processing. For a list of product identifiers, case may be significant. Compare input and output line counts, inspect removed entries and retain the original file. If records contain commas or quoted newlines, use a CSV parser rather than treating each physical line as a complete record."
      ],
      [
        "Clean a small product list without losing distinctions",
        "Start with a fictional list containing \"Notebook\", \" notebook \", \"NOTEBOOK\", \"Pen\" and a blank line. Decide whether these are the same item in your destination. A display list may benefit from consistent casing, but a source inventory system could use case or whitespace as part of an identifier. Make a copy and trim only the whitespace you intend to remove. Review the result before sorting, because the original order might contain priorities or dates.\n\nIf creating a Markdown table, preserve values containing vertical bars, and inspect the rendered column structure rather than reading the source alone. If generating slugs, compare the old URL paths first. A slug that looks cleaner is not automatically better if it breaks an existing link. Keep both the display title and the stable identifier in your working data so a text-cleanup operation cannot accidentally change both."
      ],
      [
        "Design a reproducible editing sequence",
        "Write down your operation order, for example normalize surrounding spaces, remove truly empty lines, sort display labels, then add presentation formatting. Test that the same input gives the same output on a second run. If a repeated step changes the result each time, such as repeatedly numbering already numbered lines, do not run it blindly. Use Text Diff before publication to inspect changes to punctuation, accents and paragraph boundaries. The destination preview is the last check: a Markdown renderer, résumé exporter or CMS may interpret spacing differently from the text editor."
      ],
      [
        "Classify the text before transforming it",
        "Text cleanup can mean very different things depending on the destination. A list of display labels can often be standardized for readability, while a list of account identifiers may need to preserve every character. Start by identifying whether the input is prose, structured records, source code, filenames or published headings. Write down which properties may change and which must remain stable. For prose, paragraph boundaries and punctuation can convey meaning. For identifiers, case and leading zeros can distinguish separate records. Keep a source copy in a location appropriate to its sensitivity and create a separate working copy. Use fictional samples when experimenting with unfamiliar tools. A useful first exercise is to select five representative lines, including an unusual line, and define the expected output manually. Compare the tool output with that expectation before processing hundreds of lines. This makes the transformation a deliberate editing decision rather than an uncontrolled cleanup operation."
      ],
      [
        "Understand whitespace and line endings",
        "Whitespace is not limited to ordinary spaces. Tabs, nonbreaking spaces and other Unicode spacing characters can appear in text copied from websites or documents. A nonbreaking space may intentionally keep a number and its unit together. Tabs may represent indentation in code or separators in a data export. Removing all whitespace can therefore damage both presentation and structure. Decide whether you need to trim the ends of lines, collapse repeated internal spaces or remove blank lines. These are different operations. Windows files commonly use carriage return followed by line feed, while many Unix-style files use line feed alone. Normalize line endings only when the destination requires it. A final newline can also matter to some processing tools. Test a sample containing a tab, a blank paragraph and a line with trailing spaces. Inspect the result in an editor that can display invisible characters when ordinary visual comparison is insufficient."
      ],
      [
        "Preserve language and capitalization",
        "Case conversion is useful for consistent headings but can alter proper names, abbreviations and technical identifiers. A title containing an API name may require its established capitalization even when surrounding words follow a different style. Some languages have casing rules that differ from simple English uppercase and lowercase transformations. Do not assume that a case-insensitive comparison is appropriate for every language or system. Preserve the original spelling of names unless the author or a reliable reference confirms a correction. For multilingual text, compare accented characters and combining marks after processing. Unicode normalization can make canonically equivalent sequences comparable, but does not make all visually similar characters equivalent, but it changes the underlying representation and should not be applied automatically to passwords, signatures or exact identifiers. A practical editorial workflow converts ordinary headings first and then reviews exceptions manually. Keep display text separate from stable machine identifiers so improving a heading cannot accidentally rename a resource used by another application."
      ],
      [
        "Deduplicate with an explicit identity rule",
        "Consider a product list containing the lines Pen Blue, pen blue, Pen Blue followed by a space, and Pen Black. If the list is intended for display, the first three entries may represent the same label. If it is an inventory export, they may refer to distinct source records. Define the identity rule before removing anything. Exact matching preserves all character differences; trimming and case folding broaden the definition of equality. Choose whether the first occurrence, last occurrence or a separately approved spelling should survive. Record removed entries when the input is important enough to require an audit trail. Do not deduplicate a structured file by physical lines if records can span multiple lines. For CSV, parse records and compare the intended key columns. For a contact list, a shared display name is not sufficient evidence that two people are the same. Use a stable identifier and review ambiguous matches instead of deleting records automatically."
      ],
      [
        "Sort without destroying relationships",
        "Alphabetical sorting is helpful for glossaries and navigation labels, but it is inappropriate for text whose order represents a process, ranking or chronology. Before sorting, determine whether each line is independent or belongs to a group. A heading followed by explanatory lines should move as a complete unit if it needs to move at all. Numeric-looking labels also need a defined ordering: lexical sorting can place item 10 before item 2, while numeric sorting produces a different sequence. Dates should be parsed using their known format rather than guessed from ambiguous strings. Locale-aware sorting may be needed for multilingual names. Preserve the original sequence in a separate column when working with structured records so the order can be restored. After sorting, compare the number of entries and inspect the first and last items. A correct sort should not remove entries or change their spelling unless those operations were explicitly requested as separate steps."
      ],
      [
        "Generate stable slugs and handle collisions",
        "A slug is a machine-facing identifier that often becomes part of a published URL. Generating one from a title can improve readability, but the resulting value must be checked against existing routes. Two headings such as Product Guide and Product-Guide may produce the same slug after normalization. Decide how collisions are resolved before publishing, preferably using a stable distinguishing term rather than a random change that is difficult to reproduce. Keep the title and slug as separate fields. An editorial correction to the title should not automatically change an established URL. If a URL genuinely needs to move, plan an appropriate redirect and update internal links and canonical references through the publishing system. Check non-English titles with the actual slug generator and routing rules because transliteration and Unicode handling vary. Preview the final address and confirm that it opens the intended page rather than an existing resource with a similar name."
      ],
      [
        "Prepare Markdown tables and HTML safely",
        "A Markdown table is convenient for small comparisons, but its syntax can conflict with literal content. A vertical bar inside a cell may need escaping, and multiline values may not render as expected in every Markdown implementation. Create a test row containing a pipe, an ampersand and a code fragment before converting a large table. Inspect the rendered result and compare the number of columns with the source. For complex data, consider whether a structured table format is more appropriate than Markdown. When converting Markdown to HTML, distinguish formatting from sanitization. Generated HTML can contain links or markup that the publishing environment should restrict, especially when the original input comes from other users. Use the destination's approved sanitization policy and review link targets. A preview that looks correct does not establish that the markup is safe. Check heading hierarchy and table headers as well, because these affect navigation and accessibility for readers using assistive technology."
      ],
      [
        "Review repeated text and line numbering",
        "Text repetition can help generate fictional fixtures or reusable templates, but repeated material should have a clear purpose. Avoid using repetition to inflate an article or produce a misleading impression of completeness. When numbering lines, decide whether blank lines receive numbers and whether numbering starts at zero or one. A code example may require exact source line references, while a checklist may need continuous numbering across visible items. Reapplying a numbering operation to already numbered text can produce duplicated prefixes. Preserve an unnumbered source and generate numbered output from that source each time. For a practical test, use three nonempty lines separated by a blank line and compare the result with your intended numbering policy. If the destination automatically generates list numbers, manual prefixes may cause duplicate numbering. Preview the actual published page rather than assuming the plain text representation will be displayed unchanged."
      ],
      [
        "Validate the final publishing artifact",
        "A complete cleanup workflow ends with a review of the destination rather than the intermediate text. For a résumé, inspect the exported pages for awkward breaks, clipped contact information and inconsistent headings. For a web article, review the rendered heading hierarchy, links, tables and code examples on a narrow screen as well as a desktop. For a reusable list, compare the input and output counts and explain any intentional removals. Use a text diff to inspect changed punctuation and spelling, not just the overall size of the result. Run deterministic cleanup operations twice on a sample to check whether the second pass introduces unexpected changes. Keep a short record of the operations and their order so a colleague can reproduce the result. If a change fails review, return to the preserved source rather than attempting to reconstruct lost information from the cleaned copy. Publish only after the content owner has accepted any changes that affect meaning."
      ]
    ],
    "tools": [
      "case-converter",
      "text-repeater",
      "text-sorter",
      "line-numberer",
      "slug-generator",
      "markdown-to-html",
      "markdown-table",
      "markdown-resume"
    ]
  },
  {
    "slug": "character-representation",
    "title": "Understand characters, bytes and reversible transformations",
    "category": "Development",
    "intro": "Diagnose text encoding problems with small reproducible samples.",
    "sections": [
      [
        "Start with known bytes",
        "ASCII A is decimal 65, hexadecimal 41 and binary 01000001. Non-ASCII characters can require multiple UTF-8 bytes; do not assume one byte per character."
      ],
      [
        "Choose the right representation",
        "HTML entities escape characters for particular markup contexts. Morse and phonetic alphabets assist communication, while ROT13 is a reversible substitution. None provides confidentiality."
      ],
      [
        "Check round trips",
        "Decode the output and compare with the original sample. Pronunciation conversion may require linguistic context; repeating-key XOR is not appropriate for protecting confidential data."
      ],
      [
        "Compare bytes with visible text",
        "The character é can be represented by U+00E9 or by e followed by U+0301. These may look identical but have different code point sequences and UTF-8 bytes. Compare them in an encoding inspector. Normalize only when the receiving system expects it; changing bytes can invalidate a signature or checksum."
      ],
      [
        "Trace a character through a system",
        "The character é can be represented by Unicode U+00E9 and UTF-8 bytes C3 A9. The visually similar sequence U+0065 U+0301 uses three UTF-8 bytes. A byte limit and a visible character limit therefore give different results. Compare both forms before normalizing identifiers or searching text. Normalization can be appropriate for human-readable search, but changing signed payloads, passwords or byte-exact files may invalidate them."
      ],
      [
        "Follow a multilingual message through a text pipeline",
        "Take the fictional string \"Café\" and compare its rendered text with its UTF-8 bytes. The letters C, a and f each use one byte in UTF-8; é takes two bytes when represented as the precomposed code point U+00E9. A byte-oriented hex representation is therefore 43 61 66 C3 A9. A visually similar sequence using e plus a combining accent has different bytes. This distinction matters for hashing, payload sizes and exact comparisons.\n\nChoose a representation based on the destination. HTML entities are useful when text must appear within markup; URL encoding has a different transport context; binary or hexadecimal shows bytes or numeric values. ROT13 and Morse code transformations do not protect confidential information. If the input travels between systems, write down both the source encoding and the expected receiver encoding so that a reversible representation is decoded only once."
      ],
      [
        "Use round trips as a diagnostic, not a guarantee",
        "Test a harmless sample containing an accented letter, plain ASCII, punctuation and a newline. Encode and decode it using the same tool and compare the recovered value with the original exact string. A successful match verifies the chosen transformation for that sample, not every language or every invalid input. When using pinyin or the phonetic alphabet, preserve the original spelling separately because those representations serve pronunciation or communication goals rather than universally reversible byte transport. If a downstream system displays replacement characters, inspect the raw bytes and the declared encoding before trying further transformations."
      ],
      [
        "Distinguish the layers of a text representation",
        "A character encoding problem is easier to investigate when each layer is named explicitly. A Unicode code point identifies an abstract character, an encoding describes how that value is stored as code units or bytes, and a font determines how the character appears on screen. These layers are related but not interchangeable. For example, the letter A has code point U+0041 and occupies one byte in UTF-8. The same letter occupies two bytes in UTF-16, with the order depending on the chosen byte order. A missing glyph in a font does not necessarily mean the original bytes are damaged. Conversely, a readable string can contain the wrong code points if a decoder interpreted the original bytes incorrectly. Begin troubleshooting by identifying whether the problem occurs during storage, transmission, decoding or rendering. Preserve a small original sample so each experiment can be compared with known input rather than with the result of a previous unsuccessful transformation."
      ],
      [
        "Inspect UTF-8 using a controlled sample",
        "Use the fictional string Aé€ as a diagnostic fixture. Its UTF-8 representation contains six bytes: 41 C3 A9 E2 82 AC in hexadecimal. The three visible characters therefore occupy different numbers of bytes. Enter the sample into a character encoding inspector and compare the reported values with this expected sequence. If a binary representation is required, convert each byte into eight bits and preserve leading zeros. Do not convert the entire byte sequence into a single integer unless the receiving format explicitly requires that interpretation. A numeric conversion can discard leading zero bytes and make reconstruction ambiguous. For a more demanding fixture, add a newline and a supplementary Unicode character such as an emoji. Compare the byte length with the character count reported by the application. A JavaScript string length measures UTF-16 code units, so it may not match either the UTF-8 byte length or the number of visible symbols."
      ],
      [
        "Investigate mojibake and replacement characters",
        "A common symptom of incorrect decoding is the appearance of unexpected accented characters in otherwise familiar words. This can happen when UTF-8 bytes are interpreted using a legacy single-byte encoding. The correct repair depends on whether the original bytes remain available. If they do, decode those bytes using the intended encoding and compare the result with a known sample. If only the incorrectly decoded string remains, a reversible repair may be possible in some cases, but it is not guaranteed. A replacement character, often displayed as a diamond containing a question mark, can indicate that a decoder encountered an invalid sequence and substituted a placeholder. Once information has been discarded, guessing the missing character is not a reliable recovery strategy. Check file encoding declarations, HTTP response headers and database connection settings before applying a conversion to an entire dataset. Record the exact source and destination encodings and test a small copy first."
      ],
      [
        "Choose HTML escaping for the correct context",
        "When displaying user-provided text in HTML, characters such as the ampersand and less-than sign can be interpreted as markup. HTML entities allow those characters to be represented as text in suitable contexts. For example, a literal ampersand can be written as &amp; in HTML source. The browser displays the ampersand rather than the entity spelling. If the same string is escaped twice, the visible result may instead contain the entity itself. This is a useful diagnostic when a page displays unexpected sequences beginning with an ampersand. HTML escaping is not interchangeable with JSON escaping or URL percent encoding. HTML text, quoted attributes, script content and URLs require different context-specific handling; escaping alone does not validate an untrusted URL scheme. Each syntax has its own rules, and HTML attribute values have additional context requirements. Use the escaping mechanism provided by the rendering framework when constructing an application. A standalone entity converter is helpful for inspecting examples, but it does not establish that arbitrary HTML is safe to insert into a page. Test the rendered output and preserve the original unescaped value separately."
      ],
      [
        "Use number bases without changing the underlying value",
        "Binary, decimal and hexadecimal are different ways of writing numbers. Decimal 255, hexadecimal FF and binary 11111111 represent the same nonnegative integer. A byte can be represented with two hexadecimal digits or eight binary digits when fixed width is required. The number-base converter is useful for checking such values, but numeric representation is distinct from text encoding. The string 255 contains three characters, whereas the integer 255 can fit in a single unsigned byte. Similarly, hexadecimal 41 represents the numeric value sixty-five; interpreting that byte as ASCII produces the letter A. Make the interpretation explicit in documentation and test cases. For values larger than the exact integer range of a programming language's ordinary numeric type, use a suitable arbitrary-precision representation. Check whether the receiving system expects signed or unsigned values and whether byte order matters for multibyte integers. A successful conversion of a small positive value does not validate these additional assumptions."
      ],
      [
        "Understand communication-oriented transformations",
        "Morse code represents supported symbols through patterns of short and long signals, with separation needed between characters and words. A text converter may use spaces and slashes to represent those boundaries. Test the convention with a short phrase before sharing the output. Unsupported punctuation or non-Latin characters may not have a mapping in the selected implementation. The NATO phonetic alphabet serves a different purpose: it helps people communicate letters clearly over voice channels. It is useful for spelling a fictional reference code but does not preserve every aspect of arbitrary text. Pinyin represents Mandarin pronunciation using Latin letters and may include tone information. A Chinese character can have different readings depending on context, and multiple characters can share a pronunciation. Keep the original Chinese text alongside the transliteration. None of these representations should be used as a substitute for a lossless encoding when exact recovery of the original multilingual string is required."
      ],
      [
        "Separate reversible demonstrations from security",
        "ROT13 shifts Latin letters by thirteen positions and applying it twice restores the original supported letters. This makes it useful for illustrating a reversible substitution, not for protecting sensitive information. A simple repeating-key XOR demonstration also illustrates a reversible operation on bytes, but it does not provide the security properties expected from modern authenticated encryption. Avoid entering real passwords, private messages or service credentials into educational transformations. If the requirement is secure storage or transmission, use a reviewed cryptographic library and an established protocol rather than combining encoding tools. Encoding can still be part of a secure system, for example when binary ciphertext must be transported through a text-only interface, but the encoding itself provides no confidentiality. When documenting a workflow, identify which operation provides encryption, which provides authentication and which merely changes the representation. This distinction prevents a readable-looking or unfamiliar output from being mistaken for evidence that information is protected."
      ],
      [
        "Create a regression fixture and interpret failures",
        "Build a test file containing ordinary English, an accented name, a currency symbol, a supplementary Unicode character, a tab and a newline. Record the expected UTF-8 bytes for a small portion and preserve the complete original file. Run the chosen reversible transformation, reverse it and compare the result at the appropriate level. For exact transport, compare bytes; for a user-facing search feature, compare according to the documented normalization and matching rules. If the result differs, locate the first differing byte or code point rather than relying on a screenshot. Test an invalid input separately to determine whether the tool rejects it or substitutes a value. For a production integration, repeat the test through the actual storage and transport layers, because a local converter cannot verify a remote database or API configuration. Record the input encoding, output representation and decoder version. These details make the investigation reproducible when a later deployment changes how text is handled."
      ]
    ],
    "tools": [
      "html-entities",
      "binary-text",
      "rot13",
      "morse-code",
      "xor-cipher",
      "nato-alphabet",
      "pinyin-converter",
      "char-encoding",
      "number-base"
    ]
  },
  {
    "slug": "font-assets-for-web",
    "title": "Prepare font files and readable web typography",
    "category": "Creative",
    "intro": "Reduce font payloads while preserving necessary glyphs and rights.",
    "sections": [
      [
        "Review the license",
        "Check whether the font permits conversion, subsetting and web embedding before modifying it. Retain required notices."
      ],
      [
        "Choose a representative sample",
        "Include digits, punctuation, accented letters and representative text from every script used by the intended page. Preserve required shaping features and test combining marks and contextual glyph forms. A subset that contains only English letters may fail on names or currency symbols."
      ],
      [
        "Inspect rendering",
        "Compare original and converted fonts in a test page. Check fallback behavior and line wrapping; inspect exported text images at their intended size."
      ],
      [
        "Choose a representative character set",
        "A subset containing only A–Z may work for a heading but fail for prices, accented names or punctuation. Collect representative text including digits, currency symbols and language-specific characters. Keep a fallback font and check the actual rendered page, not just the exported file size."
      ],
      [
        "Check delivery and permissions",
        "WOFF2 is designed for web delivery, but conversion does not grant redistribution rights. Check the font license before publishing. Compare the original and converted font at small and large sizes, and verify that weights and styles are correctly declared in CSS."
      ],
      [
        "Test the actual delivery configuration",
        "Compare a heading using a local fallback font with the same heading using the intended web font. Test narrow screens, bold weights and characters used by your audience. Check whether the browser downloads a separate file for each weight, and whether the license permits web embedding and redistribution. A subset may reduce transfer size but can omit required glyphs. Retain the license and test the fallback when the font request fails."
      ],
      [
        "Build a representative glyph coverage set",
        "For a fictional product website, make a small test page containing body copy, prices, currency symbols, punctuation, headings and any scripts the website actually supports. Include a few unusual names or symbols used in the interface. A font subset made only from the homepage headline may omit characters displayed in checkout, navigation or search results. Use the subset tool against a deliberately selected character set and compare the generated font with the original on that test page.\n\nWhen converting a font to a web format, keep the original licensed file and note its family, weight and style. A bold font mistakenly mapped as regular can change wrapping and layout across a site. Test font fallback when the file is unavailable; readability should not depend on one successful network request. If you have multiple language audiences, do not assume a Latin subset is sufficient."
      ],
      [
        "Compare visual and network consequences",
        "Load a real test page in a browser at a typical mobile width and a desktop width. Inspect line wrapping, missing-glyph boxes, text contrast and whether the expected variant is delivered. Compare downloaded bytes and font request timing, not just the disk sizes of local files. Avoid claiming better performance until users actually receive the smaller file or only need the subset. Preserve the applicable license notices and do not redistribute a font whose permissions you have not checked. A rendered text image may be appropriate for a decorative graphic, but ordinary web text should remain accessible and selectable."
      ],
      [
        "Inventory the typography system before conversion",
        "Begin with a list of the font families, weights and styles that the website actually uses. Inspect the navigation, body text, headings, buttons, forms and any special numeric displays. A design file may include several weights that never appear in the implemented site, while a stylesheet may request a weight that was not included in the original asset package. Record the source filename and license for each font. Keep the original licensed files separate from generated derivatives so future changes can be made from a reliable master. Identify whether the site needs italic styles, multiple writing systems or specialist mathematical symbols. This inventory prevents unnecessary conversion work and helps determine whether a system font stack would meet some requirements without an additional download. For a small site, reducing the number of genuinely required font variants can be more effective than aggressively optimizing every file in a large collection."
      ],
      [
        "Select a web format and understand its tradeoffs",
        "WOFF2 is a compressed font container designed for web delivery and is supported by modern browsers. WOFF may be relevant when an explicitly supported older environment requires it. TrueType and OpenType files are common source formats, but publishing a source file directly can transfer more data than necessary. Conversion does not automatically improve the underlying type design or repair a damaged font. Check whether the conversion tool supports the particular source format and font features you need. Variable fonts can contain multiple axes, such as weight or width, in a single file; a conversion workflow must preserve those axes if the stylesheet depends on them. Compare the generated file with the original in a test page and inspect several requested weights. Do not assume that a smaller file is equivalent if it has lost important glyphs or layout tables. Retain the original and document the conversion settings for reproducibility."
      ],
      [
        "Design subsets around actual language coverage",
        "A subset removes font data that is not needed for a chosen set of characters or features. The challenge is determining what the website will display in the future, not merely what appears on its homepage today. Include navigation labels, product names, user-facing validation messages, currency symbols and punctuation. For a multilingual site, collect representative characters for every supported writing system and test complete words, not just isolated letters. Some scripts require shaping behavior that depends on combinations of characters and font layout tables. A subset that displays isolated glyphs correctly may still render words incorrectly if necessary features were removed. For user-generated content, the possible character set may be much broader than the site's static copy. Consider a broader font or reliable fallback rather than trying to enumerate every possible name. Record the intended coverage and revisit it whenever a new language or major content category is introduced."
      ],
      [
        "Configure CSS declarations and fallback behavior",
        "Each font face declaration should identify the correct family, source, weight and style. A regular file declared as bold can cause inconsistent typography even when the download succeeds. A variable font may be declared with a supported weight range instead of separate static declarations, provided the asset actually contains that range. Choose a fallback stack with reasonable visual and metric compatibility. When the preferred font is unavailable, the page should remain readable and usable. Font display settings influence whether text is temporarily invisible, displayed using a fallback or replaced after the font arrives. The appropriate choice depends on the design and performance goals. Test with the font request blocked and then with a slow connection. Observe whether headings wrap differently, buttons grow beyond their containers or content shifts when the preferred font loads. Avoid relying on a particular font to communicate essential information through decorative glyphs alone."
      ],
      [
        "Measure transfer cost with a realistic page",
        "Create a test page that uses the same stylesheet and representative content as the production site. Open the browser's network inspector and load the page with the cache disabled for a cold-load measurement. Record which font resources are requested, their transferred sizes and when they finish loading. Repeat with the optimized assets under the same conditions. Then test a warm load to understand caching behavior. A file that is smaller on disk does not necessarily improve the page if the browser downloads additional variants or if the original asset was already cached. Inspect whether font requests compete with important images or other critical resources. Preloading may be useful for a genuinely critical font, but preloading every variant can waste bandwidth. Compare visual stability and text availability as well as bytes. Treat the measured result as evidence for that test environment rather than a universal performance claim about all visitors."
      ],
      [
        "Review readability, contrast and responsive layout",
        "Typography is not only an asset optimization problem. A readable page needs appropriate font size, line height, line length and contrast. Test body copy on a narrow screen and at increased browser zoom. Check that text does not overlap adjacent elements or require horizontal scrolling in ordinary content areas. Use the color converter to inspect equivalent color representations when implementing a design palette, but calculate contrast using the actual foreground and background colors. For ordinary text, WCAG AA generally requires a contrast ratio of at least 4.5 to 1, with a lower threshold for qualifying large text. Transparency and background images can change the effective contrast, so a color value in isolation is not sufficient. Check links, disabled states and error messages separately. Do not use a lighter font weight or a decorative typeface for critical information merely because it looks attractive in a large design preview."
      ],
      [
        "Decide when a text image is appropriate",
        "A text-to-image tool can help prepare a decorative graphic, a social sharing asset or a fixed visual treatment where exact positioning is important. It is usually not the best replacement for ordinary headings or body text on a website. Image-based text cannot be selected or resized in the same way as live text, and it may become blurry when displayed at an unexpected size. If a graphic contains meaningful words, provide an appropriate text alternative according to its purpose. Avoid duplicating the same information unnecessarily when adjacent live text already communicates it. Export at dimensions suitable for the destination and inspect the image at its actual display size. Check transparent edges against both light and dark backgrounds if the graphic is used in multiple themes. Verify that the font license permits the intended use of the generated graphic as well as any distribution of the font file itself."
      ],
      [
        "Prepare a repeatable release checklist",
        "For a fictional bilingual shop, prepare a fixture containing product headings, prices, accented names, local-language text and form errors. Record the original font assets and their licensed usage. Generate the required web formats and subsets, then compare the fixture using both original and optimized files. Verify that the intended regular and bold variants appear, that all required glyphs render and that the fallback remains readable when the preferred font is blocked. Inspect the network requests on a cold load and record the actual transferred bytes. Check the page at mobile and desktop widths and at increased zoom. Confirm that the deployed font URLs return successful responses with suitable content types and that cross-origin delivery is configured correctly if a separate asset origin is used. Keep the original files, conversion settings and license notices together. If any required script or style fails, restore the known working asset while investigating rather than publishing a broken subset."
      ]
    ],
    "tools": [
      "font-subset",
      "font-converter",
      "text-to-image",
      "color-converter"
    ]
  },
  {
    "slug": "calendar-and-estimates",
    "title": "Check calendar dates and everyday numerical estimates",
    "category": "Calculators",
    "intro": "Avoid common assumptions when working with dates, units and financial estimates.",
    "sections": [
      [
        "Specify the calendar",
        "Use an explicit reference date for age calculations. ISO week years can differ from calendar years near January 1. Confirm regional holidays against official notices."
      ],
      [
        "Keep units explicit",
        "A kilometre is 1000 metres, but converting mass to volume requires density. Roman numerals are a representation of numbers rather than a measurement system."
      ],
      [
        "Compare financial assumptions",
        "For a loan compare principal, interest rate, term and fees, not just monthly payments. Tax estimates require the applicable jurisdiction and tax year; confirm actual obligations independently."
      ],
      [
        "Work through a date boundary",
        "From 28 February 2024 to 1 March 2024 there are two elapsed calendar days. The same dates in 2025 are one day apart. If a booking counts both arrival and departure dates, its inclusive count differs from elapsed days. State the convention before comparing results."
      ],
      [
        "Separate calendar dates from durations",
        "A calendar month is not always 30 days. A local day can also differ from 24 hours when clocks change. For billing, deadlines and contracts, use the applicable rules rather than assuming a generic calculator implements them."
      ],
      [
        "Separate inclusive dates from elapsed days",
        "From March 1 to March 3 there are two calendar-day boundaries, but an inclusive booking covering both endpoints spans three dates. State the counting convention before comparing estimates. For hourly durations across daylight-saving transitions, use explicit instants and the applicable time zone."
      ],
      [
        "Specify the unit before performing the calculation",
        "Consider an event from March 1 through March 3. If the question is how many calendar dates are included, the answer is three; if the question is how many midnight-to-midnight intervals separate the dates, it is two. The correct result depends on the question. Similarly, a task that takes 90 minutes should not be recorded as 1.90 hours: ninety minutes is one and a half hours. Test a smaller case where you can calculate the expected result manually.\n\nFor an age display, record the reference date and whether the value should be completed years or an elapsed duration. For an ISO week value, pay special attention to dates near the end and beginning of the year, where week numbering can differ from the calendar year label. Use the appropriate calendar tool and check the receiving data format rather than mixing the outputs."
      ],
      [
        "Communicate assumptions when sharing estimates",
        "If you send someone a calculated value, include the input units, date reference and rounding convention. For a financial illustration, identify the assumed rate period and term; the actual agreement may include costs that are not represented in a basic calculator. A country-specific holiday list or tax result depends on the applicable jurisdiction, year and source, and should not be treated as an official determination. Keep factual inputs separate from planning assumptions so later changes can be checked without redoing the entire calculation. A useful sanity check is to reverse a reversible unit conversion or compare a simple known case with the calculator's output."
      ],
      [
        "Define the question and reference values",
        "A calculator can produce an exact result for an incorrectly specified question. Before entering values, write down what the result is supposed to represent. An age might mean completed calendar years, an elapsed duration in days or eligibility under a particular administrative rule. A loan estimate might mean a monthly installment or the total amount paid over the agreement. A unit conversion might involve length, area, volume or mass. Record the reference date, units, jurisdiction and any assumptions that affect the answer. Keep these inputs with the result when sharing it with another person. For example, a statement that a child is five years old is incomplete for a school admission decision unless the relevant cutoff date is known. A calculator can help compare dates, but the institution's admission rules determine eligibility. Separating the arithmetic from the policy prevents an estimate from being mistaken for an official decision."
      ],
      [
        "Calculate age using calendar anniversaries",
        "Completed years are normally determined by whether the birthday anniversary has occurred by the reference date. For a fictional birth date of 15 June 2000, the completed age on 14 June 2025 is twenty-four years, and on 15 June 2025 it is twenty-five years. Dividing elapsed days by 365 is not an equivalent method because leap years and the position of the birthday affect the result. Use the age calculator with an explicit reference date and check a sample immediately before and after the anniversary. A person born on 29 February requires particular care in a non-leap year because legal or administrative conventions may differ about the relevant anniversary. Do not infer the applicable rule from the behavior of a generic calculator. When an application displays years, months and days together, document the convention used to break the interval into calendar components, especially for dates near the end of a month."
      ],
      [
        "Interpret ISO weeks and year boundaries",
        "ISO week numbering uses Monday as the first day of the week, and week one is the week containing the first Thursday of the calendar year. Consequently, the ISO week year can differ from the ordinary calendar year. For example, 30 December 2024 belongs to ISO week one of 2025. A report grouped by week should store both the week number and its corresponding week year, rather than attaching the calendar year of each date. Test the ISO week calculator with dates near the beginning and end of a year and compare the results with the convention used by the reporting system. Some business calendars start weeks on Sunday or use custom fiscal periods, so their labels need not match ISO values. When exporting a weekly report, include the actual start and end dates where possible. This helps readers interpret the grouping even if they use a different calendar convention."
      ],
      [
        "Distinguish holidays from working-day rules",
        "A holiday schedule can help plan travel, deliveries and project milestones, but the applicable calendar depends on location and organization. National holidays may not include every regional holiday, and an employer may observe a substitute day when a holiday falls on a weekend. Some dates are announced or confirmed close to the event. Check the relevant official notice before making an irreversible booking or setting a contractual deadline. To estimate a five-working-day turnaround, first define whether the starting date counts, which weekdays are normally worked and which holidays are excluded. For example, if work begins on Monday and that day counts as the first working day, Friday is the fifth working day in a standard Monday-to-Friday week without holidays. If the count begins on the following day, the result is different. A general holiday list does not establish the operating hours or closure policy of a specific business."
      ],
      [
        "Convert measurements using dimensional reasoning",
        "Write the starting quantity and target unit before choosing a conversion factor. For length, one metre equals one hundred centimetres. For area, one square metre equals ten thousand square centimetres because the length conversion applies in both dimensions. For volume, one cubic metre equals one thousand litres. Confusing linear and squared factors is a common source of large errors in flooring and construction estimates. Mass and volume are different physical quantities, so converting kilograms to litres requires information about density. Temperature conversions can also involve an offset rather than a simple multiplication; zero degrees Celsius corresponds to thirty-two degrees Fahrenheit. Use the unit converter for compatible quantities and test the result with a familiar reference value. Keep sufficient precision during intermediate calculations and round the final answer according to its intended use. For material orders, distinguish mathematical coverage from additional allowance for cutting, waste or packaging constraints."
      ],
      [
        "Read and write Roman numerals consistently",
        "Roman numerals represent integers using symbols such as I, V, X, L, C, D and M. In the commonly taught modern convention, smaller symbols placed before certain larger symbols indicate subtraction, as in IV for four and IX for nine. The number 1994 is written MCMXCIV under that convention. A converter can help check chapter numbers, event editions and decorative labels. However, historical inscriptions and clock faces sometimes use alternative forms, and conventions for very large numbers are not universal. Zero and negative numbers do not have ordinary representations in the standard modern scheme. Check the supported range and validation rules of the converter rather than assuming every sequence of symbols is accepted. When Roman numerals are used in a document, keep the underlying integer separately if it will be sorted or used in calculations. Alphabetical sorting of the displayed symbols does not produce reliable numerical ordering."
      ],
      [
        "Build a transparent tax illustration",
        "Tax calculations depend on the jurisdiction, tax year, taxable base and applicable rules. A simple percentage calculation can illustrate a flat tax but does not reproduce a progressive tax system unless the brackets and other relevant rules are modeled. Suppose a fictional system charges ten percent on the first ten thousand units of taxable income and twenty percent on the next portion. For taxable income of fifteen thousand units, the illustrative tax is one thousand plus one thousand, or two thousand units. Applying twenty percent to the entire income would give a different and incorrect result under those assumptions. The effective rate in this example is approximately 13.33 percent, while the marginal rate on the next taxable unit is 20 percent under the stated fictional brackets. Actual obligations may depend on deductions, credits, exemptions, filing status and other factors. Verify that a tax calculator supports the applicable rules and date before using it for planning. Keep fictional examples distinct from official rates and obtain qualified assistance when a filing decision requires it."
      ],
      [
        "Compare loan estimates on consistent assumptions",
        "A monthly installment is only one part of a borrowing illustration. Record the principal, term, interest rate convention, payment frequency and fees. For a conventional fixed-rate amortizing example with principal twelve thousand units, nominal annual interest of twelve percent and twelve monthly payments, the monthly rate is one percent under the stated convention. The standard amortization formula gives a payment of approximately 1,066.19 units before fees, assuming payments occur at the end of each month. Multiplying the payment by twelve gives an approximate total of 12,794.28 units, subject to rounding and final-payment adjustment. A longer term may reduce the monthly installment while increasing total interest. A zero-interest example without fees simply divides the principal by the number of payments. Compare estimates using the same assumptions and check whether the calculator includes fees or other charges. These are mathematical illustrations, not offers or determinations of affordability."
      ],
      [
        "Verify and communicate the result",
        "Prepare a small worksheet with the original inputs, the selected calculator, the expected convention and the output. For dates, test a leap-year boundary and a known ISO week transition. For measurements, reverse a compatible conversion and check that rounding explains any small difference. For a financial illustration, compare the result with a manually calculated simple case and state whether fees or taxes are included. If an estimate will be used in a purchase, booking or administrative submission, verify the relevant external rules separately. Record the date on which any variable rates or holiday information were obtained. Avoid presenting unnecessary decimal places when the inputs themselves are approximate. A useful result explains what was calculated, which assumptions were used and what remains outside the model. This makes the estimate easier to review and update when circumstances change, without requiring another person to reconstruct the calculation from an unexplained number."
      ]
    ],
    "tools": [
      "age-calculator",
      "holiday-schedule",
      "roman-numeral",
      "unit-converter",
      "tax-calculator",
      "loan-calculator",
      "iso-week"
    ]
  },
  {
    "slug": "network-lookup-limits",
    "title": "Interpret network and contact lookup results carefully",
    "category": "Development",
    "intro": "Understand what public identifiers can and cannot establish.",
    "sections": [
      [
        "Avoid identity assumptions",
        "A postcode can cover multiple addresses and a phone prefix may not identify the current carrier. Email alias rules vary by provider. Number portability, shared network gateways, corporate VPNs and mobile carrier NAT mean that a network or contact identifier rarely maps cleanly to a single person or physical street address."
      ],
      [
        "Check representation",
        "IPv4 contains 32 bits. Coordinate order matters: latitude 30 and longitude 70 are not interchangeable. A generated MAC address is a synthetic identifier, not evidence of ownership. Before comparing or storing lookup inputs, confirm whether the system expects decimal degrees or degrees-minutes-seconds, dotted-quad IPv4 or integer notation, and normalized or verbatim email strings."
      ],
      [
        "Treat lookup results as limited evidence",
        "Domain records may omit registrant details. User agents can be modified. Use fictional samples and avoid sending private identifiers to lookup services unnecessarily. Record the exact input, timestamp and data source whenever a lookup informs an engineering or support decision."
      ],
      [
        "Interpret a lookup carefully",
        "The address 192.0.2.10 belongs to a documentation range, not a real public host you should try to contact. An IP converter can show its hexadecimal representation, but that says nothing about the identity or location of a person. WHOIS data may be redacted, stale or refer to a service provider."
      ],
      [
        "Avoid false conclusions",
        "A lookup failure does not prove that a domain is unregistered or that a server is offline. Check the relevant registry or authoritative service, and distinguish a timeout from a negative result. Do not use approximate network information as evidence of personal identity."
      ],
      [
        "Interpret a documentation address",
        "The address 192.0.2.1 belongs to a range reserved for documentation. It is suitable for examples but not evidence of a real customer or server location. A DNS result can identify a configured endpoint without identifying the person operating it. Treat missing records, timeouts and access restrictions as distinct outcomes."
      ],
      [
        "Use documentation data as your first test",
        "Try a public documentation address such as 192.0.2.10 instead of an address taken from a customer log. The IPv4 tool can represent the address numerically or in bytes; that transformation is not a claim about who operates a network. Likewise, a User-Agent string may report a browser family or device type, but the string can be changed and its contents are not proof of the visitor's real hardware or identity.\n\nFor a contact-data import, test a fictional email spelling and a postal code from the relevant address format. Check that the normalization output preserves the value required by your receiving system. Avoid treating an email spelling rule, a prefix result or a geographic lookup as account verification. If a lookup depends on an external data source, note the source and the date when recording your result."
      ],
      [
        "Step-by-step workflow for safe network and contact diagnostics",
        "Begin by isolating the exact symptom you are trying to explain, such as a failed delivery webhook, a rejected registration form or a layout bug reported on a particular device. Never paste real customer IP addresses, phone numbers or email addresses into external tools when a synthetic equivalent can reproduce the formatting or parsing behavior.\n\nSecond, normalize the format of the input before drawing conclusions. Use MCKI's IPv4 Converter to inspect dotted-quad, integer, binary and hexadecimal forms of a documentation address like 192.0.2.10 or 198.51.100.42. Use the Coordinate Converter to verify whether a location pair is written in latitude-first or longitude-first order. Use the Email Normalizer on a synthetic address to see how case folding, whitespace trimming or provider-specific subaddress rules behave.\n\nThird, inspect protocol and registration metadata with appropriate skepticism. Run the User-Agent Parser on a sample browser header to separate browser engine, version and platform hints, remembering that headers can be spoofed or frozen by privacy-preserving browsers. Use the WHOIS Lookup tool for domain registration context, checking nameservers, registrar status and expiration dates while noting that privacy redaction hides personal ownership.\n\nFourth, generate synthetic test fixtures rather than borrowing real hardware or subscriber data. Use the MAC Address Generator to produce locally administered test addresses for lab scripts, and test Postcode Lookup and Mobile Lookup with published sample prefixes or non-sensitive test ranges. Document what each tool confirmed about syntax versus what requires authoritative verification."
      ],
      [
        "Worked example: triaging a suspicious sign-in alert without overreaching",
        "Suppose an operations team reviews an alert showing a sign-in attempt from a documentation test range 203.0.113.25, a User-Agent string claiming Chrome on Android, a postal code from a regional hub and a phone number prefix associated with an older carrier block. A hasty conclusion might label the session fraudulent because the phone carrier and postal city do not match.\n\nA disciplined check tells a different story. Converting 203.0.113.25 in the IPv4 Converter confirms it is a valid 32-bit address in the TEST-NET-3 documentation block, and its integer or hexadecimal form is simply another encoding of the same 4 bytes. Parsing the User-Agent string shows the declared client family, yet mobile browsers frequently route traffic through carrier gateways located hundreds of kilometers away from the user's billing postal code. Meanwhile, a Mobile Lookup based on historical prefix allocation cannot detect whether the subscriber ported the number to another carrier years ago.\n\nSimilarly, checking a contact record with the Email Normalizer might show that plus-addressing or dots in the local part are stripped by one provider but treated as distinct mailboxes by another. If a system aggressively normalizes email addresses at login without matching its registration rules, a legitimate user can be locked out or merged with another account. The correct response is to log the normalized and raw values separately and require an actual authentication challenge rather than guessing intent from approximate metadata."
      ],
      [
        "Common mistakes and troubleshooting",
        "One frequent mistake is reversing latitude and longitude when importing coordinates into mapping or geofencing pipelines. Latitude spans from minus 90 to plus 90, whereas longitude spans from minus 180 to plus 180. Swapping the pair 33.6844 and 73.0479 places a marker in the wrong hemisphere or an entirely different region. Verify coordinate order, hemisphere signs and the source datum before saving; a converter cannot infer the intended location from ambiguous input.\n\nAnother common error is treating MAC addresses as permanent hardware proofs. Modern operating systems randomize MAC addresses on public Wi-Fi networks, and virtual machines or containers routinely assign locally administered addresses. When using the MAC Address Generator for network lab testing, check the second-least-significant bit of the first octet to distinguish locally administered addresses from vendor-assigned ones.\n\nA third pitfall is assuming WHOIS or postcode lookups return real-time, authoritative truth. WHOIS servers enforce rate limits, return cached responses or redact fields under data-protection rules. Postcode boundaries change and can span large rural areas or single high-density buildings. Treat timeouts, rate-limit errors and redacted fields as incomplete data rather than negative assertions."
      ],
      [
        "Limitations and appropriate alternatives",
        "Client-side formatters, parsers and prefix lookups excel at validating syntax, converting representations and generating synthetic fixtures. They cannot prove who operates an IP address, confirm whether an email inbox actively receives mail, verify current mobile carrier ownership after number porting or authenticate a physical device.\n\nWhen your workflow requires authoritative answers, use the right mechanism for the question. For email ownership, send a time-limited verification token to the address. For domain control, inspect DNS TXT records or authoritative registry responses. For geolocation or compliance decisions, rely on user-declared addresses verified through billing or postal delivery rather than IP-derived estimates. For network access control, use cryptographic credentials and mutual authentication rather than User-Agent strings or MAC filters."
      ],
      [
        "Practical verification checklist",
        "Confirm that every sample IP address, MAC address, phone number and email used in documentation or test fixtures uses appropriate reserved documentation values or deliberately fictional fixtures that cannot inadvertently identify a real person.\n\nVerify coordinate order and sign conventions before writing spatial data to a database or API.\n\nCheck that email normalization preserves the exact local-part rules required by your authentication and billing systems.\n\nRecord the lookup timestamp, source registry and any redaction or timeout status alongside WHOIS or prefix results.\n\nEnsure no security or identity decision relies solely on a User-Agent string, IP geolocation estimate or unverified contact prefix."
      ],
      [
        "Frequently asked questions",
        "Can an IPv4 address tell me a user's street address? No. At best, IP geolocation databases map address blocks to an ISP point of presence, city or region, which can be wrong for mobile networks, VPNs and corporate proxies.\n\nWhy does Email Normalizer treat dots or plus tags differently from my mail server? Email local-part rules belong to the receiving mail provider. Some providers ignore dots or subaddress tags after a plus sign, while others treat them as completely separate accounts. Always test against your own policy.\n\nAre generated MAC addresses safe to use on a production network? Use locally administered addresses only inside isolated labs or virtual test environments where you control address assignment, and never duplicate an active hardware address on the same layer-2 segment.\n\nWhat should I do when WHOIS lookup returns redacted fields? Note the registrar, domain status and nameservers, which remain visible for operational debugging, and use official abuse or registrar contact forms if you need to reach the domain operator."
      ],
      [
        "Distinguish technical interpretation from identity",
        "Suppose support receives a request with a device string that looks mobile and a network address associated with a broad provider. The useful response is to reproduce the layout on an appropriate browser size and ask the customer for details if necessary. It is not reasonable to infer a person's name, exact location or intent from these fields. WHOIS data may be delayed, redacted or registered to an intermediary. Preserve only the minimum technical information needed to diagnose the issue and use documented account or service verification when ownership matters. If the tool reports uncertainty or no match, keep that uncertainty in your report rather than converting it into a confident conclusion."
      ]
    ],
    "tools": [
      "postcode-lookup",
      "mobile-lookup",
      "email-normalizer",
      "coordinate-converter",
      "ipv4-converter",
      "whois-lookup",
      "user-agent-parser",
      "mac-address-generator"
    ]
  },
  {
    "slug": "development-release-checklist",
    "title": "Prepare small code changes for a safer release",
    "category": "Development",
    "intro": "A checklist for formatting, configuration and repository hygiene.",
    "sections": [
      [
        "Separate formatting from correctness",
        "Format a small source file and run its tests. Minification should preserve behavior; retain original source for debugging. SQL formatting does not prevent injection. Keeping formatting diffs separate from logic diffs also helps reviewers spot subtle condition changes, missing error checks or unintended side effects before merge."
      ],
      [
        "Protect configuration",
        "Use fictional environment variables in examples. Check tracked files separately because gitignore does not remove existing tracked secrets. Review permissions rather than granting broad write access. Never commit API keys, database passwords or signing tokens into sample files or test fixtures."
      ],
      [
        "Document and measure",
        "Render architecture diagrams using the target Mermaid version. Token counts depend on the tokenizer; use the model-specific count when estimating input limits. Clear release notes and accurate diagrams help reviewers and operators understand what changed without reading every line of a diff."
      ],
      [
        "Make a release fixture",
        "Keep a fictional JSON response, a sample environment file without secrets and a representative URL. Record the expected output for each transformation. Run these fixtures before and after dependency upgrades. A successful formatter output is not a substitute for application integration tests or authorization checks."
      ],
      [
        "Acceptance tests that catch real regressions",
        "For a JSON utility, record a valid input such as {\"id\":\"001\"}, malformed input such as {\"id\":}, and an empty input. The valid case must preserve the string identifier, the malformed case must show an error, and the empty case must not silently report success. Repeat on a narrow viewport and with keyboard navigation. Record the commit, browser and observed output rather than marking a feature passed merely because its page loads. A failed acceptance test should block release until the behavior is corrected or the limitation is documented."
      ],
      [
        "Make a change small enough to verify",
        "Imagine changing a web service to read a new feature flag and display a different navigation label. Start with a version-controlled branch, write a fictional environment file that includes the flag, and note the old behavior and expected new behavior. Use a formatter to make the diff readable, but do not submit unrelated formatting changes in the same batch if they make the actual behavior harder to review. Confirm that unexpected or missing values are handled deliberately.\n\nBuild the application in the same runtime version used by the release environment. Run existing tests and add a case that would fail on the old implementation. For a browser application, verify both the ordinary action and its failure path on a narrow and wide screen. Keep a known working commit so that rollback is a concrete action rather than a vague suggestion."
      ],
      [
        "Step-by-step pre-release workflow with MCKI tools",
        "Start by auditing configuration and repository hygiene before touching production branches. Paste a sanitized example environment file into MCKI's Env Parser to confirm every key-value pair parses cleanly without stray quotes, trailing whitespace or duplicate keys. Generate or update repository ignore rules with the Gitignore Generator so local build artifacts, editor folders and temporary credential files stay untracked. Inspect the generated ignore patterns line by line to verify that intentional build templates or public configuration examples are not excluded by mistake.\n\nNext, review file permissions and database queries. If your release includes deployment scripts or static server assets, verify POSIX permission bits with the Chmod Calculator so configuration files are not left world-writable or unintentionally executable. Check whether any shell wrapper or container entrypoint requires owner execute permission while keeping environment files readable only by the service account. When reviewing migration scripts or reporting queries, format them with the SQL Formatter to make joins, filters and parameter placeholders easy to inspect.\n\nThen clean and inspect code artifacts. Use the Code Beautifier on snippets you are reviewing or documenting, and test the Code Minifier on client assets when you need to check compressed byte size, keeping source maps or unminified originals in version control. Comparing formatted and minified outputs side by side helps catch accidental syntax assumptions, such as missing semicolons or comments that affect template literals. If the release updates an architectural flow or state machine, preview the diagram in the Mermaid Editor to confirm syntax validity before publishing documentation. Finally, if your release includes prompt templates, documentation summaries or structured context payloads, check their size with the Token Counter so you do not exceed downstream model or API limits."
      ],
      [
        "Worked example: shipping a feature flag and configuration update",
        "Consider a small release that adds a FEATURE_NEW_NAV flag, adjusts a SQL reporting query and ships a helper script on Linux. First, a developer creates an example configuration with FEATURE_NEW_NAV=false and SESSION_SECRET=example-placeholder-only, then runs it through the Env Parser. The parser reveals a duplicate FEATURE_NEW_NAV line further down the file that would have silently overridden the intended default.\n\nSecond, the developer formats the updated query in the SQL Formatter. Reading the formatted clauses makes it obvious that a WHERE clause was missing parentheses around an OR condition, which would have returned archived records alongside active ones. Fixing the grouping before commit avoids a data leak in the admin report.\n\nThird, the deployment script sets permissions on a generated config directory. Checking 755 versus 644 in the Chmod Calculator confirms that data files receive 644 (owner read-write, group and others read-only) while only the directory and runner script carry execute bits. Fourth, the team updates the release flow diagram in the Mermaid Editor to reflect the new flag branch, and measures the updated system prompt in the Token Counter to confirm it fits comfortably within the service budget. After running the project's type checker, unit tests and production build, the team merges the small diff with a clear rollback commit recorded."
      ],
      [
        "Common mistakes and troubleshooting",
        "A classic repository mistake is adding .env to .gitignore after the file was already committed. Git continues tracking files already in the index even when they match .gitignore. Always check tracked files with git ls-files and rotate any real credential that ever entered commit history.\n\nAnother frequent issue is assuming code minification is a security boundary or a harmless no-op. Minifying code with missing semicolons or relying on function names via reflection can break runtime behavior. Run source-level tests and appropriate smoke or integration tests against the production build, including minified output where applicable.\n\nDevelopers also confuse SQL formatting with SQL safety. Pretty-printing a query improves human review, yet string interpolation inside a query remains vulnerable to injection. Always verify parameterized bindings in the application code.\n\nFinally, teams sometimes skip permission checks because development happens on a permissive local filesystem. Moving a script to a Linux container or CI runner can expose overly broad file modes or missing execute bits, so verify permissions before packaging. Record every permission requirement in your deployment checklist so subsequent releases keep the same baseline."
      ],
      [
        "Limitations and appropriate alternatives",
        "Browser-based formatters, env parsers and permission calculators help catch syntax errors and review configuration locally, but they do not replace CI pipelines, static security scanners or staging environments. The Token Counter estimates token counts for common tokenizers, yet exact billing and context limits depend on the target API's own tokenizer endpoint.\n\nFor secrets management, use dedicated secret stores or environment injection provided by your hosting platform instead of plain text files. For database safety, rely on parameterized query builders, prepared statements and migration runners with transaction support. For code quality, pair manual formatting checks with automated linters, type checks and end-to-end tests in CI."
      ],
      [
        "Practical verification checklist",
        "Confirm no real secrets, tokens or private hostnames appear in committed example files or test fixtures.\n\nVerify that .gitignore covers build outputs, local environment files and temporary artifacts, and that no sensitive file is already tracked in git history.\n\nCheck file and directory permissions in deployment scripts so read-only assets do not carry unnecessary write or execute bits.\n\nRun automated linters, type checks, unit tests and the production build in the target runtime version.\n\nTest both the happy path and error states on desktop and mobile viewports before tagging or deploying the release."
      ],
      [
        "Frequently asked questions",
        "Should I format the entire repository before a bug fix? No. Format only the lines you changed or run formatting in a separate commit so reviewers can see the behavioral change clearly.\n\nDoes .gitignore delete sensitive files from Git history? No. It only prevents untracked files from being staged accidentally. Remove secrets from tracked files and revoke or rotate exposed credentials promptly. Removing a file from the current revision does not erase earlier commits; assess history cleanup and downstream copies separately.\n\nWhy test minified output if source tests already pass? Minification can alter whitespace-sensitive patterns, strip comments or rename symbols that poorly written code inspects by name.\n\nWhen should I use the Token Counter during a release? Use it whenever you ship system prompts, documentation chunks or structured payloads to an LLM endpoint that enforces strict context windows. Measuring token counts before release prevents unexpected truncation, keeps prompt budgets predictable and avoids runtime failures when inputs grow."
      ],
      [
        "Treat a release checklist as evidence",
        "Record each check with its result: type checks, unit tests, integration tests, build, dependency review and deployed smoke test. A successful unit suite does not mean a deployed environment has correct secrets or database settings. If the output includes a minified script or database query, test that exact artifact rather than a simplified hand-written equivalent. A diagram can help communicate the workflow, and a token counter can help estimate text size, but neither substitutes for runtime evidence. Review the change with a small fictional sample, keep credentials outside the test fixtures, and mark the release as pending whenever a required gate has not completed."
      ]
    ],
    "tools": [
      "code-beautifier",
      "code-minifier",
      "sql-formatter",
      "chmod-calculator",
      "gitignore-generator",
      "env-parser",
      "mermaid-editor",
      "token-counter"
    ]
  },
  {
    "slug": "identifiers-and-integrity",
    "title": "Choose identifiers and integrity checks for application data",
    "category": "Security",
    "intro": "Distinguish random identifiers, hashes and keyed authentication.",
    "sections": [
      [
        "Match the purpose",
        "An identifier distinguishes records but does not grant access. Use an appropriate cryptographic random generator for secrets; a time-sortable identifier can expose generation time. Selecting the wrong primitive—such as using a predictable ID as a download token or a fast unkeyed hash for password storage—creates subtle security and reliability bugs."
      ],
      [
        "Check integrity",
        "A hash can compare two byte sequences. HMAC additionally uses a secret key to authenticate a message. Use synthetic test data and reviewed implementations. Always verify that both producer and consumer encode the input identically, including character encoding and line endings."
      ],
      [
        "Protect passwords",
        "A strength estimate cannot detect every compromised password. Use unique passwords and appropriate password hashing on the server; never paste production credentials into demonstration tools. Client-side strength feedback is helpful for guiding users away from trivial patterns, not a substitute for server-side rate limiting and adaptive hashing."
      ],
      [
        "Compare identifiers with checksums",
        "Generate two UUIDs and observe that their values differ. Then hash the same sample text twice with SHA-256: the digest should be identical. Change one character and compare again. UUIDs identify records; hashes help compare content. Neither establishes who created the data."
      ],
      [
        "Verify the source of a checksum",
        "A checksum downloaded from the same compromised source as a file cannot establish authenticity. Obtain the expected digest through a trusted channel or verify a digital signature. Use the exact file bytes, because line endings and encoding can change the digest."
      ],
      [
        "Distinguish identity from file verification",
        "Two copies of an identical file should produce the same SHA-256 digest even when their filenames differ. Changing one byte will normally produce a different digest. A random UUID can identify each copy independently but cannot establish whether their contents match. Compare a downloaded file against a digest obtained from a trusted publisher channel. A checksum supplied by the same compromised source as the file is not independent evidence of authenticity."
      ],
      [
        "Choose identifiers from the system requirement",
        "A fictional order service might use an opaque generated order ID while separately recording a checksum for an exported invoice file. The order ID identifies a database record. The checksum provides a way to compare two byte sequences. Neither field alone establishes that someone is authorized to read the order. If you generate an identifier in a browser for testing, confirm the expected textual format, storage size and whether the receiving database enforces uniqueness.\n\nFor integrity testing, create two tiny files containing the same text but different line endings, such as a line ending in LF and the same line ending in CRLF. A file hash reflects the bytes, so the hashes can differ even if an editor renders the files similarly. Compare the original file rather than manually retyping its apparent text. Preserve both the algorithm name and the digest value."
      ],
      [
        "Step-by-step guide to choosing identifiers and integrity primitives",
        "First, decide whether you need a public record identifier, a sortable event key or an unguessable capability token. Use MCKI's UUID Generator when you need a standard 128-bit identifier for database rows or API resources that interoperate across languages. Standard UUID v4 values carry 122 random bits and avoid leaking sequence counts or creation timestamps. Use the ULID Generator when you need lexicographically sortable identifiers that group recent records together in B-tree indexes, keeping in mind that the leading 48 bits encode a millisecond timestamp.\n\nSecond, when you need an opaque synthetic token or test fixture string—such as a mock API key format, a URL-safe slug or a custom alphabet code—use the Random String Generator. Configure the character set and length to match your test schema, avoiding visually ambiguous characters when humans must type a code, and remember that real production secrets must be generated on the server with a cryptographically secure random source.\n\nThird, select an integrity check that matches your threat model. Use the Hash Generator with SHA-256 or SHA-512 to compute deterministic digests for comparing payloads, detecting accidental corruption or verifying release artifacts against a trusted checksum. When a receiver must verify both that a message was not altered and that it came from a party holding a shared secret—such as a webhook signature—use the HMAC Generator with a synthetic test secret and canonical message payload. Compare digests using a constant-time equality helper in application code rather than standard string comparison.\n\nFourth, when designing user-facing password forms, test synthetic example passphrases in the Password Strength tool to see how length and character variety affect entropy estimates, while enforcing real password policies and breached-password checks on the backend."
      ],
      [
        "Worked example: designing an order export and webhook pipeline",
        "Imagine an invoicing service that creates an export job, stores a downloadable CSV and sends a webhook notification when the file is ready. The engineering team assigns each export job a ULID from the ULID pattern so operations dashboards can sort recent jobs chronologically without exposing sequential integer counts like order 1, 2 and 3. Each invoice item inside the database keeps a standard UUID v4 so independent services can generate IDs without coordination.\n\nOnce the CSV is built, the worker computes its SHA-256 digest (tested locally with the Hash Generator on a synthetic CSV sample) and stores the hex digest alongside the file metadata. Anyone downloading the file can verify that no bytes were truncated in transit. However, a SHA-256 digest alone cannot prove to a third-party webhook listener that the notification genuinely came from the invoicing service.\n\nTo authenticate the webhook, the service signs the exact raw JSON body and timestamp using HMAC-SHA256 and a shared secret stored in the server vault. During local development, a developer uses the HMAC Generator with a fictional secret such as test-webhook-secret-only and a synthetic payload to verify that both sender and receiver serialize whitespace and UTF-8 bytes identically before comparing signatures in constant time."
      ],
      [
        "Common mistakes and troubleshooting",
        "A widespread mistake is using an unkeyed hash like SHA-256(secret + message) instead of HMAC. Naive concatenation can suffer from length-extension vulnerabilities in certain hash families and fails to follow standard authentication practices. For standalone shared-key message authentication, use a reviewed MAC such as HMAC; authenticated encryption protocols may provide authentication without a separate HMAC.\n\nAnother common error is exposing ULIDs or UUID v1 values in contexts where creation timestamps are sensitive. Because ULIDs embed a millisecond timestamp, an observer can tell exactly when a record was created and estimate creation volume. If creation time should remain private, use random UUID v4 or an opaque random identifier.\n\nDevelopers also run into signature mismatches when verifying HMACs over parsed and re-serialized JSON. Changing key order, indentation or Unicode escaping alters the underlying bytes and invalidates the HMAC. Compute and verify the HMAC over the bytes specified by the webhook protocol, often the exact raw request body, and confirm whether lowercase hex or Base64 encoding is expected by the receiving endpoint before deploying the integration."
      ],
      [
        "Limitations and appropriate alternatives",
        "Browser-based generators and hash tools are ideal for prototyping, verifying test vectors and checking format compatibility. They must never receive real production secrets, live HMAC keys or user passwords. Likewise, fast cryptographic hashes like SHA-256 are designed for speed and integrity checking, not for storing user passwords.\n\nFor password storage, use dedicated password-hashing algorithms such as Argon2id or scrypt, or bcrypt for appropriate legacy systems with unique per-password salts. For public artifact signing where recipients should not hold a shared secret, use asymmetric digital signatures such as Ed25519 or RSA-PSS rather than HMAC. For database primary keys at massive write scale, benchmark UUID v4, UUID v7 and ULID against your database engine's index fragmentation behavior."
      ],
      [
        "Practical verification checklist",
        "Confirm whether each identifier may expose creation timestamps and choose UUID v4 or ULID accordingly.\n\nVerify that database columns and API schemas enforce the exact case, hyphenation and length of UUIDs, ULIDs or random strings.\n\nCheck that file integrity digests are obtained from a trusted channel separate from the file host when authenticity matters.\n\nTest HMAC verification using raw byte payloads, synthetic secrets and constant-time comparison functions.\n\nEnsure passwords are evaluated on the server with a proper password-hashing algorithm and never pasted into online utilities."
      ],
      [
        "Frequently asked questions",
        "What is the difference between a UUID and a ULID? Both are 128-bit identifiers, but a standard UUID v4 is randomly generated while a ULID encodes a 48-bit timestamp followed by 80 bits of randomness, making ULIDs sortable by creation time.\n\nCan I reverse a SHA-256 hash to recover the original text? No. Cryptographic hash functions are one-way mappings, though short or predictable inputs can be guessed by brute force if not properly salted and keyed.\n\nWhy does my HMAC output not match the server's header? Check whether the server signs the raw body or includes a timestamp prefix, whether the digest is hex or Base64 encoded, and whether line endings or UTF-8 encoding differ.\n\nIs a strong score from a password strength checker enough to accept a password? No. A strength checker estimates entropy locally, but your server must also check against known breached password lists and enforce rate limits."
      ],
      [
        "Separate trust from consistency",
        "A downloaded file matching a provided digest is evidence that its bytes match what the digest describes; it does not independently prove who supplied the digest. When a trusted sender and receiver use a shared secret for an HMAC, both must agree on the precise message bytes and algorithm. Keep real keys on the intended systems, not in sample payloads, and use fictional data for tool demonstrations. For authentication and password storage, use the application's established security design and dedicated password-hashing mechanisms rather than treating a fast hash or random identifier as a complete login solution."
      ]
    ],
    "tools": [
      "random-string",
      "hash-generator",
      "password-strength",
      "uuid-generator",
      "ulid-generator",
      "hmac-generator"
    ]
  },
  {
    "slug": "image-assets-and-print",
    "title": "Prepare image assets for websites and printed materials",
    "category": "Creative",
    "intro": "Check dimensions, transparency and permissions before exporting assets.",
    "sections": [
      [
        "Set the output requirements",
        "Check platform icon sizes and official photo requirements. For printed barcodes, test a physical sample and obtain legitimate product identifiers where required. Separating web, mobile and print specifications early prevents exporting a single asset that fails every destination."
      ],
      [
        "Inspect edges and colors",
        "A transparent cutout can show halos on a contrasting background. GIF palettes limit colors; compare gradients after export. Check image slices for missing pixels at their boundaries. Always preview transparent graphics over both light and dark surfaces before shipping."
      ],
      [
        "Review rights and delivery",
        "Only remove watermarks from assets you are authorized to modify. Base64 generally increases size; untrusted SVG needs security review. Image-only PDFs are not automatically searchable. Keep licensing notes and source attribution alongside your working project folder."
      ],
      [
        "Calculate dimensions for a print job",
        "A 6 by 4 inch image at 300 pixels per inch needs 1800 by 1200 pixels. A 900 by 600 pixel original supplies only 150 pixels per inch at that size. Upscaling changes the pixel count but does not recover missing original detail."
      ],
      [
        "Check the final delivery",
        "Ask the printer about bleed, color profile and accepted formats. Keep text and logos as vectors where possible. Export a proof, inspect edges and transparency, and confirm that cropping does not remove essential content. A browser preview cannot guarantee a particular printed color."
      ],
      [
        "Calculate pixel requirements",
        "A 6 × 4 inch print at 300 pixels per inch requires 1800 × 1200 pixels. A smaller source can be resampled but does not gain original detail. Confirm bleed and trim requirements with the printer and inspect a proof before ordering a large print run."
      ],
      [
        "Prepare two different outputs from one source",
        "Imagine a fictional event poster that needs a print file and a small web preview. Start with the source asset and write down the two target sizes separately. For a planned 4-inch-wide image at 300 pixels per inch, the calculated target is 1200 pixels across. If the original is 500 pixels wide, changing the numeric resolution does not recreate missing detail. Compare the actual pixel dimensions with the intended printed size and consult the printer's requirements for bleed, color and file delivery.\n\nFor the web preview, select a crop suitable for the surrounding page, choose the format based on transparency or photograph detail, and compare the available compression results. Use the converter's maximum-edge setting to avoid exporting a huge preview accidentally. If a logo originates as a vector graphic, keep the vector source for applications that can use it and make raster copies only where needed."
      ],
      [
        "Step-by-step workflow across web and print asset tools",
        "Start by organizing your master files and choosing the exact tool for each deliverable. If you are preparing a product sheet or event handout that needs a scannable label, generate a clean sample in MCKI's Barcode Generator and test it at the intended print scale before committing to packaging. When you need to bundle printed flyers, proofs or scanned artwork into a single handout, use PDF from Images to assemble the pages in order while keeping the original raster files intact.\n\nFor web and app deliverables, match the export format to the UI slot. Use the App Icon Generator to export the required square icon sizes for mobile and desktop manifests rather than scaling a single favicon in CSS. When preparing a portrait for an ID or badge template, use the ID Photo tool to check framing and margins against the issuer's official specification. If you need to split a wide banner or sprite sheet into grid tiles, use the Image Slicer and verify every tile boundary at 100 percent zoom.\n\nFor lightweight inline graphics and UI states, convert small raster icons with Image to Base64 or turn clean vector icons into CSS-ready strings with SVG to Data URI—keeping an eye on payload size so large images do not bloat stylesheets. For short looping product previews, export a compact clip with the GIF Maker and check for color banding. When isolating a subject, use Background Cutout and test the alpha edges on contrasting backgrounds; if you are adding proof marks to your own drafts, apply them with Image Watermark, and use Watermark Remover only on assets you own or have explicit permission to edit."
      ],
      [
        "Worked example: shipping a product launch kit for web and print",
        "Suppose a small hardware maker is launching a tabletop lamp and needs assets for three channels: a 5-by-7 inch printed spec card at 300 PPI, a storefront grid of cropped detail tiles and a mobile web app icon.\n\nFirst, the designer checks the print card requirement: 5 by 7 inches at 300 PPI demands 1500 by 2100 pixels, plus bleed if the printer trims edge-to-edge. The studio photograph is 4000 by 3000 pixels, which can cover a 1500 by 2100 portrait crop if the subject fits within that crop; confirm composition and any bleed requirements before export. The designer generates a sample EAN-style or Code 128 warehouse barcode in the Barcode Generator, places it on the draft card with generous quiet-zone margins and combines the front and back proofs using PDF from Images for a test print.\n\nSecond, for the storefront feature grid, the designer slices a 1800 by 600 pixel panorama into three 600 by 600 tiles using the Image Slicer, checking that no thin border line is split awkwardly across tile edges. A small vector badge is encoded with SVG to Data URI for instant CSS rendering, while a transparent studio cutout created with Background Cutout is tested against both white and charcoal product cards to catch stray edge fringes. Third, the team runs the square brand mark through the App Icon Generator to produce crisp platform sizes without blurry browser downscaling."
      ],
      [
        "Common mistakes and troubleshooting",
        "One frequent mistake is embedding large photographs with Image to Base64 directly inside HTML or CSS. Base64 encoding expands binary data by roughly one-third and prevents browsers from caching the image independently of the stylesheet. Reserve inline data URIs for tiny, critical icons and serve larger photos as separate files.\n\nAnother common error is printing barcodes or QR labels without a quiet zone or testing them only on screen. Glossy paper glare, ink spread on porous stock and low contrast between foreground and background can cause physical scanners to fail even when a smartphone camera reads the screen preview.\n\nTeams also run into trouble when applying Background Cutout or Watermark Remover to low-resolution or heavily compressed JPEGs. Compression artifacts around hair, glass or fine text often leave jagged halos or smeared pixels. Always start from the highest-resolution uncompressed or lightly compressed original you are authorized to edit."
      ],
      [
        "Limitations and appropriate alternatives",
        "Browser-based image tools work in RGB color space and cannot natively output press-ready CMYK separations or Pantone spot colors. When a commercial offset printer requires CMYK PDF/X files, crop-mark bleeds or ICC profile conversions, finish the final prepress export in dedicated desktop publishing software after prototyping layout and dimensions.\n\nSimilarly, SVG to Data URI does not sanitize untrusted third-party SVGs, which can contain embedded scripts. Always inspect or sanitize external SVG files before serving them. For official passport or government ID photos, verify the final print or upload against the agency's latest biometric and lighting rules rather than relying solely on automated framing."
      ],
      [
        "Practical verification checklist",
        "Confirm pixel dimensions meet 300 PPI at the physical print size, including any printer-requested bleed.\n\nTest printed barcodes and labels with a physical scanner or target app at actual scale.\n\nInspect transparent cutouts and sliced tiles over both light and dark backgrounds at 100 percent zoom.\n\nVerify that Base64 and SVG data URIs are reserved for small assets and that untrusted SVGs have been sanitized.\n\nConfirm you hold rights to modify any asset before removing watermarks or publishing derivative files.\n\nRecord the final export dimensions, format and color expectations in a release note so future updates reproduce the same quality without guesswork."
      ],
      [
        "Frequently asked questions",
        "Can I upscale a 600-pixel web image to print at 300 PPI? You can resample the pixel count upward, but software cannot invent real fine detail that was never captured. Keep the print size smaller or locate the original high-resolution file.\n\nWhen should I use SVG to Data URI instead of Image to Base64? Use SVG data URIs for crisp vector icons and logos that scale cleanly at any screen density, and reserve raster Base64 for tiny bitmap assets only when a separate HTTP request is undesirable.\n\nWhy does my GIF look grainy compared with the original video? The GIF format supports at most 256 colors per frame, which causes banding in smooth gradients. Keep clips short, reduce frame dimensions or use modern video formats where supported.\n\nIs it legal to use Watermark Remover on stock previews? No. Watermarks protect copyrighted previews; only remove watermarks from your own drafts or assets you have licensed and are permitted to edit. Always keep proof of license or ownership alongside your project assets before publishing.\n\nHow do I check whether an app icon or ID photo meets official requirements? Measure the exported pixel dimensions, aspect ratio, background uniformity and file size against the target platform's latest specification, then inspect the actual file on a test device or upload preview."
      ],
      [
        "Inspect assets in their actual destination",
        "Print a small test of a barcode or QR asset at the intended scale and test it with the equipment or app that will read it. Check transparent edges over light and dark backgrounds and confirm that watermark text does not obscure necessary information. Background removal and restoration are approximate pixel operations; inspect the edges and use only material you are permitted to modify. For a photo intended for an official document, check the issuer's instructions rather than trusting a preset alone. File names and generated sizes are convenient aids, not proof that the output satisfies every recipient."
      ]
    ],
    "tools": [
      "barcode-generator",
      "image-to-base64",
      "svg-to-datauri",
      "image-slicer",
      "image-watermark",
      "watermark-remover",
      "app-icon",
      "id-photo",
      "gif-maker",
      "cutout",
      "pdf-from-images"
    ]
  },
  {
    "slug": "csv-import-troubleshooting",
    "title": "Troubleshoot CSV import errors and incorrect field values",
    "category": "Development",
    "intro": "Diagnose shifted columns, missing leading zeros and unexpected characters before importing customer or inventory records.",
    "sections": [
      [
        "Reproduce the problem with three rows",
        "Imagine importing an inventory sheet where item 0012 becomes 12 and the description Red, large appears in two columns. Create a fictional three-row file containing those cases rather than sharing the real inventory. Include the header and one ordinary row so you can distinguish a general parsing failure from an unusual field."
      ],
      [
        "Look at the raw text",
        "A spreadsheet hides the separators that a CSV parser actually reads. The row 0012,\"Red, large\",5 contains three fields, not four. Quotes around the description protect its comma. A literal double quote inside a quoted field is normally doubled. Check whether your export uses commas, semicolons or tabs before choosing a parser."
      ],
      [
        "Preserve identifiers as strings",
        "An inventory identifier is not a quantity. Converting 0012 to a number loses information even though the arithmetic value is unchanged. Decide which columns are identifiers, dates and quantities before importing. In JSON, compare {\"id\":\"0012\",\"qty\":5} with {\"id\":12,\"qty\":5}; only the first preserves the original identifier."
      ],
      [
        "Investigate encoding and line endings",
        "If names containing accents display incorrectly, determine the source encoding before attempting replacements. A UTF-8 byte order mark may also affect the first header in some importers. Quoted fields can contain line breaks, so splitting a CSV file on every newline is not a reliable parsing strategy."
      ],
      [
        "Validate before committing",
        "Compare the number of records, required columns and a few known values with the source. Use the CSV-to-JSON tool to inspect a synthetic sample and the JSON formatter to read the result. A successful conversion does not establish that a database import will satisfy uniqueness constraints or business rules."
      ],
      [
        "When the file is too sensitive",
        "Do not paste actual customer addresses, payroll records or access tokens into a diagnostic example. Recreate the problematic punctuation and data types using fictional values. Keep the original export and test the import in a non-production environment before replacing existing records."
      ],
      [
        "Create an import acceptance fixture",
        "Use a three-row file with an empty cell, a quoted comma and an identifier with leading zeros. Record the intended types and values before import. Compare the resulting records, not merely the absence of an error message."
      ],
      [
        "Step-by-step CSV troubleshooting workflow",
        "Begin by isolating a minimal synthetic sample of three to five rows that reproduces the exact import failure. Never copy real customer records or financial exports into browser tools when a fictional row with identical punctuation and encoding reproduces the bug.\n\nSecond, inspect the raw character encoding and invisible bytes using MCKI's Character Encoding Inspector. Look for a leading UTF-8 BOM (EF BB BF) attached to the first column header, mixed CRLF and LF line endings, or non-breaking spaces that look identical to regular spaces in a spreadsheet.\n\nThird, convert the synthetic sample using the CSV to JSON Converter and inspect the structured output in the JSON Formatter. Viewing the parsed objects immediately reveals whether a stray unescaped quote merged two rows together, whether a delimiter mismatch collapsed all columns into one string, or whether leading zeros were stripped during type inference.\n\nFourth, when comparing a working export from last week against a broken export from today, paste sanitized snippets of both into the Text Diff tool. Line-by-line comparison highlights subtle header renames, added trailing commas, changed delimiter characters or altered quoting rules."
      ],
      [
        "Worked example: fixing a broken supplier catalog import",
        "Suppose a warehouse team imports a supplier CSV and notices three bugs: SKU 00419 turns into 419, product notes containing commas spill into the price column, and the first header id fails validation even though it reads id on screen.\n\nTo diagnose safely, an engineer builds a three-row synthetic CSV with headers id,note,price and rows 00419,\"Cable, 2m\",12.50. Inspecting the original file bytes for EF BB BF reveals a UTF-8 BOM before the i in id; a pasted text sample may already have lost that marker, explaining why the importer's exact header lookup missed it. Next, converting the broken supplier sample (with fictional product names) in the CSV to JSON Converter and reading it in the JSON Formatter shows that the supplier's new export dropped double quotes around notes containing commas, shifting price values one column to the right.\n\nFinally, comparing the original file bytes confirms the supplier switched from UTF-8 without BOM to UTF-8 with BOM; Text Diff can help compare decoded header text and changed semicolon delimiters in one regional sheet. The fix is straightforward: handle a UTF-8 BOM at the beginning of the decoded file according to the parser's documented behavior, enforce RFC 4180 quoting on the supplier export, and configure the importer to keep the id column as a string."
      ],
      [
        "Common mistakes and troubleshooting",
        "The most frequent CSV mistake is opening and re-saving a clean CSV in desktop spreadsheet software before importing it. Spreadsheets often strip leading zeros from postal codes and SKUs, reformat ISO dates like 2026-04-01 into local month-day strings, and replace UTF-8 characters with local Windows-1252 equivalents upon saving. Even viewing a file and clicking Save on exit can silently rewrite dozens of columns.\n\nAnother common error is writing a quick split-on-comma script instead of using a real CSV parser. Naive splitting breaks on quoted commas, escaped double quotes and embedded newlines inside multi-line address or description fields. Rely on a tested RFC 4180 parser in your application language.\n\nA third pitfall is ignoring trailing empty columns or inconsistent row lengths. If a header has five columns and one row has four or six, strict importers reject the file while lenient ones silently shift values or insert nulls. Always assert exact column counts on every row during validation.\n\nA fourth mistake is assuming every CSV file uses a comma delimiter. European and regional exports frequently use semicolons because commas serve as decimal separators, while database dumps often use tabs. Inspect the raw header line before selecting delimiter settings."
      ],
      [
        "Limitations and appropriate alternatives",
        "CSV has no built-in schema, type system or universal standard for null versus empty string. Browser converters and text diff tools are ideal for inspecting small synthetic samples, yet they cannot validate foreign-key constraints, uniqueness across a million-row table or database transaction rollbacks.\n\nFor recurring multi-megabyte data pipelines, validate imports against an explicit schema in your backend ETL job, stream rows in batches inside a staging table, and reject malformed rows into an error report with line numbers rather than silently coercing types. When exchanging structured nested data between APIs, prefer JSON or Parquet over CSV."
      ],
      [
        "Practical verification checklist",
        "Test a minimal three-row synthetic fixture containing leading zeros, quoted commas, escaped quotes and empty cells.\n\nInspect the first header and special characters for a UTF-8 BOM or mojibake using an encoding inspector.\n\nVerify that converted JSON objects match the expected column count and preserve string types for IDs and postal codes.\n\nCompare working and failing export samples with a text diff to spot delimiter or header changes.\n\nConfirm record counts, rejected rows and staging table values before committing a production import."
      ],
      [
        "Frequently asked questions",
        "Why did my first column name fail to match even though it looks identical? A UTF-8 byte order mark (BOM) at the start of the file attaches invisible bytes to the first header name unless the parser strips it.\n\nHow do I keep leading zeros in CSV files? Store the raw CSV without opening it in a spreadsheet editor, or configure your importer to treat identifier columns as text strings rather than numbers.\n\nWhat if a field contains both a comma and a double quote? Enclose the entire field in double quotes and double any internal quote characters, following RFC 4180 conventions.\n\nShould I clean CSV files in a browser tool before uploading to production? Use browser tools on small fictional samples to diagnose syntax and encoding bugs, then apply deterministic fixes in your automated import pipeline. Keeping the repair logic in version-controlled code and testing it against representative fixtures improves reproducibility and avoids manual editing errors.\n\nHow do I verify that a repaired CSV will not break downstream systems? Run your three-row acceptance fixture—including leading zeros, quoted commas, accented characters and empty cells—through both the staging importer and the downstream report or API consumer before importing the full file."
      ],
      [
        "Check repeated records with the same identifier",
        "Suppose a fictional inventory contains rows \"001,Pen\", \"001,Black pen\" and \"002,Notebook\", with headers id,name. If id represents a unique key, the second row conflicts with the first even though the descriptions differ. In CSV Data Cleaner, enter id as the duplicate key and inspect the output. The first matching record is preserved, so choose a different strategy if the later row is the authoritative update. If you leave the duplicate key empty, the two distinct descriptions make these whole records different. Neither behavior can decide your business rule for you.\n\nTry the same operation on a field containing a comma or a newline inside quotes, and compare the output with the original parsed values. Preserve 001 as text. Spreadsheet software may interpret it as a number after opening the file, even when the CSV correctly stores the characters. If leading zeros matter, test the application's import settings before changing the source data."
      ],
      [
        "Review the export for spreadsheet interpretation",
        "CSV is a text transport format, but a spreadsheet may treat values beginning with formula-like characters as expressions. The cleaner reports potential formula cells and offers a deliberate apostrophe-prefix option. That option modifies the data and does not make every spreadsheet workflow safe; use it only when appropriate and check the actual destination. For a database or API import, keep original values by default and validate them according to the schema. Confirm the count of accepted records, rejected records, and duplicates before committing any bulk import."
      ]
    ],
    "tools": [
      "csv-json",
      "json-formatter",
      "text-diff",
      "char-encoding"
    ]
  },
  {
    "slug": "pdf-application-package",
    "title": "Prepare a PDF application package for online submission",
    "category": "Documents",
    "intro": "A practical workflow for arranging certificates, supporting pages and scanned documents without losing important information.",
    "sections": [
      [
        "Start with the recipient's requirements",
        "Before opening a PDF editor, check whether the recipient wants one file or several, a maximum size, a particular page order or searchable text. A university application and a supplier quotation may have very different requirements. Write a short page inventory so you know what the finished package should contain."
      ],
      [
        "Make a working copy",
        "Suppose the package contains a one-page cover, a two-page form and three one-page certificates. The expected total is six pages. Keep each original separately, especially digitally signed documents. Editing a signed file can invalidate its signature, so ask whether a signed original must be submitted separately."
      ],
      [
        "Inspect scans before combining",
        "A photograph of a document may have perspective distortion, shadows or clipped edges. Check the smallest printed text at normal viewing size. Rotate the page if necessary and preserve all required stamps and margins. Converting an image into a PDF does not automatically create searchable text."
      ],
      [
        "Arrange pages for the reader",
        "Put the cover and form first if that matches the instructions, then supporting evidence in the order referenced by the form. Use the page organization tool to inspect the sequence. If the recipient requires printed page numbers, check that they do not obscure existing text or signatures."
      ],
      [
        "Check the exported file",
        "Open the output in a different PDF viewer and compare its page count with your inventory. Search for a known phrase from a text-based page. If the phrase cannot be found on a scan, OCR may be needed. Inspect the first and last page and every transition between source documents."
      ],
      [
        "Avoid accidental disclosure",
        "A black rectangle drawn over a name is not necessarily a secure redaction. Underlying text or annotations may remain accessible. Use a proper redaction workflow for sensitive records and verify the result independently. For confidential applications, use an approved processing environment."
      ],
      [
        "Check the recipient's requirements",
        "A portal may specify a maximum file size, accepted page dimensions or a requirement for separate signed documents. Confirm these constraints before merging. Open the downloaded package and check every required attachment against the submission checklist."
      ],
      [
        "Step-by-step workflow using MCKI PDF tools",
        "First, convert any loose document photographs or scanned certificates into clean PDF pages using MCKI's PDF from Images tool. Check orientation and margins immediately so upside-down or sideways scans do not get buried inside a larger bundle.\n\nSecond, combine your cover sheet, application form and supporting pages in the exact sequence requested by the portal using PDF Merge. Keep a clear inventory of how many pages each source file contributed so you can verify the combined total immediately after export.\n\nThird, if a source PDF contains extra instruction sheets, blank trailing pages or pages in the wrong rotation, clean it up with PDF Organize. Remove unnecessary filler pages and rotate sideways tables before final export.\n\nFourth, audit the finished file before uploading. Open it in PDF Inspector to confirm total page count, page dimensions, rotation angles and document metadata. Then run PDF Extract Text on key pages to verify which sections contain real selectable text versus flat raster images, and check that no hidden text remains where you expected content to be removed."
      ],
      [
        "Worked example: assembling a six-page grant submission",
        "Imagine preparing a six-page submission for a municipal small-business grant portal that enforces a single-PDF upload under 10 MB, portrait letter-size pages and searchable text on the main application form.\n\nYou start with three inputs: a two-page digitally filled application form, a three-page financial summary PDF that includes a blank fourth instruction page, and a clear smartphone scan of a one-page business license saved as a JPEG. First, you convert the license JPEG with PDF from Images and verify it sits upright. Next, you open the financial summary in PDF Organize, delete the blank fourth page and confirm three pages remain.\n\nThen you combine all three files in PDF Merge in the exact order listed by the portal: form (pages 1–2), financial summary (pages 3–5) and license (page 6). Finally, you inspect the six-page export in PDF Inspector—confirming consistent page geometry and six total pages—and run PDF Extract Text to verify that the form and financial summary text extract cleanly while noting that page 6 is an image scan as expected."
      ],
      [
        "Common mistakes and troubleshooting",
        "A common mistake is merging a digitally signed PDF—such as an official transcript or notarized certificate—with other pages. Modifying or re-saving a cryptographically signed PDF can invalidate the signature or change its validation status. Some incremental changes may be permitted by the signature policy; verify the signed original and any edited copy separately. Ask the recipient whether signed documents should be uploaded as separate attachments.\n\nAnother frequent error is mixing portrait and landscape pages or wildly different page sizes, such as A4 scans alongside US Letter forms, without checking how the portal's automated previewer crops them. Inspect page dimensions in PDF Inspector so nothing gets clipped.\n\nApplicants also get tripped up by giant camera photos embedded directly into PDFs, pushing a six-page file past a 5 MB or 10 MB portal limit. Resize overly large scans to legible reading dimensions before converting them with PDF from Images.\n\nA fourth oversight is leaving descriptive draft filenames, personal notes or outdated document properties in the final package. Check the title and author fields in PDF Inspector and rename the final output file to match the portal's naming convention before submission."
      ],
      [
        "Limitations and appropriate alternatives",
        "Client-side PDF merging, organizing and text extraction are designed for assembling, reordering and inspecting non-restricted documents locally. They do not perform optical character recognition (OCR) on flat scanned images, and they are not a secure redaction tool.\n\nIf a portal strictly requires every scanned page to be text-searchable, run OCR in a dedicated document suite before final assembly. If you must remove confidential numbers or personal details from a PDF, use true redaction software that permanently strips underlying text objects and metadata, then verify using a dedicated redaction inspection workflow. Text extraction is only one supplementary check and cannot establish that sensitive images, metadata, attachments or previous revisions are absent. Likewise, if a portal requires PDF/A archival compliance, embedded font subsets or cryptographic digital signatures, export the final deliverable from an archival-compliant authoring tool after prototyping your page order."
      ],
      [
        "Practical verification checklist",
        "Confirm the combined page count matches your source inventory and contains no blank or duplicate pages.\n\nVerify every page is oriented upright and uses consistent, unclipped dimensions.\n\nCheck that the exported file size fits under the submission portal's upload limit.\n\nRun text extraction on form pages to check selectable text, and use a separate dedicated redaction verification process for sensitive content.\n\nKeep all original unmerged files and digitally signed originals backed up separately.\n\nOpen the final PDF in a second independent viewer and test downloading a copy to confirm the uploaded file matches the version you reviewed locally. Keeping a dated copy alongside your submission receipt makes it much easier to resolve any later portal formatting question or re-upload request without rebuilding the entire package."
      ],
      [
        "Frequently asked questions",
        "Why did my merged PDF lose its digital signature? Merging rewrites the PDF structure and page tree, which invalidates cryptographic signatures tied to the original file bytes. Submit signed originals separately when required.\n\nHow can I tell if a PDF page is searchable or just an image? Run PDF Extract Text on the file; if a page returns empty text despite showing printed words visually, it is a flat image scan.\n\nDoes deleting a page or drawing a box hide confidential text? Deleting a page removes it from the page tree, though metadata may remain; drawing a black box over text does not remove the underlying text at all. Use true redaction when confidentiality matters.\n\nWhy is my combined PDF much larger than expected? Uncompressed high-resolution camera photos inside a single scanned page can add several megabytes. Downsize images to legible print dimensions before converting to PDF.\n\nWhat should I do if the portal rejects my PDF after I merged it? Verify the file size limit, confirm the file is not password-protected or encrypted, check that all pages use standard page sizes in PDF Inspector, and test opening the exact exported file in a second independent PDF viewer."
      ],
      [
        "Plan the document before choosing a merge operation",
        "A fictional application might require an application form, a two-page résumé and a one-page certificate. Make a list of the desired order, expected page count and whether the recipient needs selectable text. Prepare any scans first so rotation and crop mistakes do not propagate into several copies. Use an appropriately sized scan that remains legible without unnecessarily increasing the package size. Keep the originals separate; if the receiving party later requires individual files, you should not need to reconstruct them from a combined document.\n\nWhen assembling a PDF, choose the exact ranges from source documents and check that no blank cover or duplicate page is included unintentionally. If the application portal specifies one PDF rather than several attachments, check its file-size and format conditions directly. A merge tool cannot know those conditions merely from the filenames."
      ],
      [
        "Perform the final inspection as a separate step",
        "Reopen the exported PDF and review the first and last page as well as each boundary between source documents. Use PDF Inspector's optional JSON report if you need a record of page geometry and rotation; it does not contain the page text or certify the document's content. Try extracting text from a page that should be selectable and inspect any unexpectedly empty results. Review metadata and visible details for information that should not be shared. Do not assume replacing text with a watermark or cropping a visible area constitutes redaction. Only submit the final file after the recipient's actual upload requirements have been checked."
      ]
    ],
    "tools": [
      "pdf-merge",
      "pdf-organize",
      "pdf-info",
      "pdf-extract-text",
      "pdf-from-images"
    ]
  },
  {
    "slug": "website-image-budget",
    "title": "Measure and reduce a website image performance budget",
    "category": "Creative",
    "intro": "Work through a realistic homepage image delivery decision using dimensions, compression and visual inspection.",
    "sections": [
      [
        "List the images that actually appear",
        "A small business homepage might have one hero photograph, six service thumbnails and a logo. Each has a different job. The hero establishes context, thumbnails help visitors distinguish services and the logo identifies the business. Exporting every image at the same dimensions wastes bandwidth or reduces clarity. Inventory every visual slot above and below the fold before opening an image editor so you optimize the files that actually govern first-load speed."
      ],
      [
        "Calculate dimensions from the layout",
        "If a thumbnail displays at 320 CSS pixels wide, a 640-pixel source is a reasonable candidate for a two-times-density display. A hero spanning 1200 CSS pixels needs a different source. These are starting points, not universal requirements: responsive layouts and device density determine which image is appropriate."
      ],
      [
        "Compare formats with the same crop",
        "Take a copy of a photograph and export JPEG and WebP versions at identical dimensions. Compare actual file sizes and look at faces, fine textures and gradients. For a transparent logo, test a format that preserves alpha. Do not choose a format solely because its extension sounds modern."
      ],
      [
        "Set a measurable budget",
        "For an illustrative page, a 250 KB hero plus six 60 KB thumbnails totals 610 KB of image data before the logo and other assets. Reducing each thumbnail to 40 KB saves 120 KB. Measure the actual exported files rather than assuming a compression percentage translates directly into a page-speed improvement."
      ],
      [
        "Deliver assets appropriately",
        "Responsive image candidates allow a browser to select a suitable size. Reserve image dimensions in the layout to reduce unexpected shifts. Avoid lazy-loading the main above-the-fold image by default; below-the-fold images are better candidates. Measure the real page on a constrained mobile connection."
      ],
      [
        "Finish with a visual and rights check",
        "Inspect the exported assets at their intended display sizes and keep original photographs separately. Verify permission to publish each image and check metadata for private location information. A smaller file is only a win if it still communicates what the visitor needs to see."
      ],
      [
        "Measure the actual transfer",
        "Use the browser network panel with cache disabled to compare image transfer sizes on a representative mobile viewport. Distinguish compressed transfer size from decoded pixel memory. Repeat under the same conditions before attributing an improvement to a format change."
      ],
      [
        "Step-by-step image budget workflow with MCKI tools",
        "First, inspect every existing image with MCKI's Image Inspector. Record its current pixel width, height, aspect ratio, format and byte size. Flag any file whose natural dimensions are more than twice its largest rendered CSS width, because oversized images waste both download bandwidth and browser decode memory.\n\nSecond, crop any mismatched aspect ratios with the Image Cropper before resizing. Cropping first avoids stretching subjects or carrying invisible off-screen pixels inside a CSS object-fit container. Keep your master file untouched and export each layout slot—hero banner, card thumbnail or social preview—from the clean original.\n\nThird, run copies through the Image Converter to compare equivalent outputs across JPEG, WebP and PNG at identical dimensions. For photographs, test JPEG and WebP; for crisp UI graphics with sharp edges or transparency, compare lossless PNG and lossless WebP.\n\nFourth, dial in compression with the Image Compressor while inspecting fine textures, skies, skin tones and overlaid text at 100 percent zoom. Finally, do not forget browser tab and bookmark icons: generate appropriately sized icon assets with the Favicon Generator so the browser does not download an oversized logo just to render a 32-pixel tab icon."
      ],
      [
        "Worked example: cutting an illustrative homepage image payload",
        "Suppose a local studio audits its homepage on a mobile viewport and records 1,420 KB of image downloads on initial load: one 4000-by-2667 hero photo exported as an uncompressed PNG at 780 KB, four 1600-by-1200 service thumbnails at 140 KB each (560 KB total), and an 80 KB oversized PNG used as the site favicon.\n\nSetting an initial image budget of 350 KB, the team tackles each asset systematically in MCKI's tools. Using Image Inspector confirms the hero is displayed at most 1200 CSS pixels wide on desktop and 390 pixels on mobile, and its 3:2 ratio matches a clean crop in Image Cropper. Exporting a 1200-pixel WebP copy and compressing it moderately brings the hero down from 780 KB to around 125 KB, while an 800-pixel mobile variant comes in even smaller.\n\nFor the four service thumbnails rendered at 300 CSS pixels wide, resizing copies to 600 by 450 pixels and converting with Image Converter and Image Compressor cuts each card to roughly 38 KB (152 KB total). Replacing the 80 KB PNG favicon with a proper icon set from Favicon Generator trims that overhead to a few kilobytes. Combined transfer drops from 1,420 KB to under 290 KB—fitting comfortably inside the 350 KB budget without altering visual clarity."
      ],
      [
        "Common mistakes and troubleshooting",
        "A common mistake is applying aggressive lossy compression to screenshots containing small UI text or crisp lines. JPEG and lossy WebP introduce ringing and smudge artifacts around sharp contrast edges; use PNG or lossless WebP for interface screenshots and diagrams.\n\nAnother frequent error is adding loading=\"lazy\" to the homepage hero image. Lazy-loading the largest above-the-fold element delays the browser from discovering and fetching it until layout completes, hurting perceived load speed even when the file itself is small.\n\nTeams also overlook decoded memory on mobile devices. A heavily compressed 4000-by-3000 JPEG might transfer in 200 KB, yet once decoded in RAM as RGBA pixels it consumes roughly 48 megabytes of memory. Always resize pixel dimensions down to what the layout actually needs rather than relying solely on quality sliders."
      ],
      [
        "Limitations and appropriate alternatives",
        "Local compression and conversion tools optimize individual source files, but they do not replace server-side caching headers, CDN edge resizing or responsive HTML markup. Even a perfectly compressed WebP will reload slowly if your server sends no Cache-Control header or serves a desktop hero to a 360-pixel phone without srcset and sizes attributes.\n\nWhen managing hundreds of user-uploaded images dynamically, pair static asset budgets with an automated build-time image pipeline or CDN transform service. Always verify final performance in real browser tooling under throttled network and CPU profiles rather than judging strictly from file size on a fast laptop."
      ],
      [
        "Practical verification checklist",
        "Confirm every image on the page is sized appropriately for its largest rendered slot plus typical device pixel density.\n\nVerify photographic assets use lossy JPEG or WebP while logos and transparent graphics preserve crisp edges and alpha.\n\nCheck that width and height attributes are declared on image elements to prevent cumulative layout shift.\n\nConfirm above-the-fold hero images load eagerly while off-screen images use lazy loading.\n\nVerify favicons are generated at compact icon sizes and inspect total image bytes in the browser network panel with cache disabled.\n\nCompare mobile and desktop viewports separately and inspect the actual selected image resource on narrow screens. Browser caching, pixel density and candidate selection can affect which file is downloaded.\n\nDocument the baseline and final byte totals in your release note so future content updates stay within the established budget rather than creeping back upward over time. Re-check the image transfer whenever a designer adds a new homepage section or swaps out a seasonal hero banner."
      ],
      [
        "Frequently asked questions",
        "What is a good total image budget for a content or landing page? Budgets depend on the visual complexity of the page, but keeping initial above-the-fold images lean—often a few hundred kilobytes total on mobile—gives visitors a fast first paint on cellular networks.\n\nShould I compress an already compressed JPEG a second time? Avoid repeated lossy re-compression. Always return to your original source photo or master export when experimenting with new dimensions or quality settings.\n\nWhy does a small WebP file still look blurry on a high-density screen? Check its natural pixel width in Image Inspector. If a 320-pixel image is displayed in a 600-pixel slot on a Retina display, low pixel dimensions—not compression—cause the softness.\n\nDoes changing an image format automatically strip EXIF metadata? Not necessarily. Inspect exported files before publishing if they might contain GPS coordinates, camera serial numbers or internal editing notes."
      ],
      [
        "Compare the effect of margins, density and repeated cards",
        "For a fictional landing page, estimate the image layout before processing the files. Assume one wide hero and three equally sized product cards. Write the displayed hero and card widths for mobile and desktop, then choose candidate pixel dimensions that fit those contexts. A product card displaying at 300 CSS pixels may benefit from a 600-pixel variant for a higher-density screen, while a much larger archival photograph remains useful as the source. Resize copies rather than deleting the originals.\n\nMake a table with each candidate's dimensions and actual exported bytes. If the hero is 160 KB and the three cards are 70 KB each, those four files total 370 KB before considering other assets. A target of 300 KB would require improving one or more assets or changing which images load initially. Do not estimate savings only from a quality-slider value; measure each exported file and inspect the visuals."
      ],
      [
        "Measure before and after on comparable visits",
        "Use a browser's network panel with a consistent viewport and cache state. Verify which resource URLs are actually requested, including any responsive image candidates and images loaded further down the page. Record the measured transfer and compare the same scenario before and after the change. If a large image is loaded only when a user requests it, distinguish its optional transfer from the initial page budget. Check text readability and the crop after resizing. A better byte count is useful only when the final page still meets its communication and design requirements."
      ]
    ],
    "tools": [
      "image-cropper",
      "image-compressor",
      "image-converter",
      "image-inspector",
      "favicon-generator"
    ]
  },
  {
    "slug": "date-time-api-checklist",
    "title": "Test timezone and daylight-saving behavior in date APIs",
    "category": "Development",
    "intro": "A worked guide to timestamps, time zones, date-only fields and calendar boundaries.",
    "sections": [
      [
        "Identify what the field represents",
        "A birthday is usually a calendar date, while an order submission is an instant. A scheduled appointment may need both a local time and a named time zone. Treating all three as interchangeable timestamps can shift a date or change the intended appointment time. Document this distinction directly in your API schema before writing parsing code."
      ],
      [
        "Check timestamp units first",
        "Unix time 1700000000 in seconds represents 2023-11-14 22:13:20 UTC. The same instant in milliseconds is 1700000000000. If an API expects milliseconds and receives seconds, the resulting date can be decades away from the intended value. Document the unit explicitly."
      ],
      [
        "Keep offsets and zones distinct",
        "An offset such as +05:00 describes a difference from UTC at a particular instant. A named zone can include historical or seasonal rules. For recurring appointments, preserve the intended local time and zone rather than assuming a fixed offset is always sufficient."
      ],
      [
        "Test calendar boundaries",
        "January 1, 2021 belongs to ISO week 53 of 2020. Reporting code that groups by calendar year and ISO week number independently can mislabel that record. Include leap days, month ends and dates around New Year in a small regression set."
      ],
      [
        "Compare API payloads",
        "A fictional payload might contain createdAt: 2023-11-14T22:13:20Z and birthDate: 1990-06-15. The first identifies an instant and the second a date. Check the API contract before converting either field. Use the timestamp tool for a known instant and inspect the JSON representation separately."
      ],
      [
        "Verify the receiving system",
        "A correct conversion in a browser does not prove that a database driver, server serializer or reporting application uses the same rules. Run an end-to-end test and compare the stored value with the displayed value in the intended zone. Avoid using real personal records for debugging."
      ],
      [
        "Test ambiguous local times",
        "A local clock time can occur twice during a daylight-saving transition or not occur at all. Include an explicit offset for an unambiguous instant, or a named timezone plus a documented ambiguity-resolution policy for local scheduling, according to the API contract. Test both transition cases in the actual application rather than assuming a timestamp converter resolves ambiguity."
      ],
      [
        "Step-by-step verification workflow with MCKI date and JSON tools",
        "First, inspect the raw JSON payload in MCKI's JSON Formatter to verify every date, timestamp and duration field has the exact string or numeric type your contract specifies. Confirm whether fields are nullable, whether timestamps include explicit Z or numeric offsets, and whether Unix timestamps are serialized as seconds or milliseconds.\n\nSecond, validate epoch instants using the Timestamp Converter. Enter known reference values—such as 0, 1700000000 and 1700000000000—to confirm your API and client agree on units and UTC conversion.\n\nThird, check date intervals and billing cycles with the Date Calculator. Verify how month-end dates like January 31 plus one month, leap-year February 29, and inclusive versus exclusive day counts behave compared with your backend logic.\n\nFourth, validate weekly reporting boundaries using the ISO Week tool. Test late-December and early-January dates to ensure week-based grouping pairs the ISO week number with the ISO week-numbering year rather than the plain calendar year."
      ],
      [
        "Worked example: debugging a shifted billing report across time zones",
        "Imagine an invoicing API that records subscription renewals in UTC and produces a weekly summary grouped by ISO week. A customer in a UTC+05:00 time zone renews at 01:30 local time on Monday, 2025-01-06. In UTC, that instant is Sunday, 2025-01-05T20:30:00Z.\n\nFirst, an engineer checks the payload in JSON Formatter and sees renewedAt formatted as a UTC string alongside billingDate formatted as 2025-01-06. Converting the Unix value 1736109000 in the Timestamp Converter confirms it equals 2025-01-05T20:30:00Z—meaning UTC grouping places the renewal on Sunday of the previous week, while local-zone grouping places it on Monday of the new week.\n\nNext, checking 2025-01-01 and 2024-12-30 in the ISO Week tool exposes a second bug in the report: the SQL query combined calendar year with ISO week number, labeling 2024-12-30 (which belongs to ISO week 1 of 2025) as week 1 of 2024. Finally, using the Date Calculator verifies that a 30-day trial starting on February 1 in a non-leap year ends on a different calendar date than in a leap year, prompting explicit unit tests around February 28 and 29."
      ],
      [
        "Common mistakes and troubleshooting",
        "A classic mistake is parsing a date-only string like 2026-07-01 with new Date() in JavaScript and then displaying it in a negative UTC offset such as UTC-05:00. Because ECMAScript treats YYYY-MM-DD as midnight UTC, converting to local time shifts the displayed date backward to June 30.\n\nAnother frequent bug is hard-coding daylight-saving offsets—such as assuming New York is always UTC-05:00 or London is always UTC+00:00. Always store named IANA time zone identifiers (like America/New_York or Europe/London) for future local schedules and let an up-to-date tzdata database calculate the offset.\n\nTeams also make mistakes by mixing calendar year with ISO week numbers or adding 86,400 seconds to advance a local calendar date. Adding a fixed 24 hours crosses DST spring-forward and fall-back transitions incorrectly, landing at 01:00 or 23:00 instead of the same wall-clock time.\n\nA fourth pitfall is testing only on a developer laptop configured in UTC. Local machines set to UTC conceal entire classes of date-shift and daylight-saving regressions that immediately surface for users in America/New_York, Europe/London or Asia/Karachi."
      ],
      [
        "Limitations and appropriate alternatives",
        "Browser-based converters inspect single instants, offsets and calendar calculations quickly, yet they cannot test how your server's runtime, database column types (such as TIMESTAMP WITH TIME ZONE versus TIMESTAMP WITHOUT TIME ZONE) or outdated tzdata packages behave under load.\n\nFor production applications, standardize on ISO 8601 strings or Unix epoch integers for instants, YYYY-MM-DD strings for calendar dates, and named IANA zones for future human schedules. Keep automated test suites pinned to multiple host time zones—including UTC, a negative offset and a DST-observing zone—so bugs surface in CI rather than in customer invoices."
      ],
      [
        "Practical verification checklist",
        "Confirm every date field in the API schema is explicitly classified as an instant, a date-only calendar value or a zoned local wall-clock time.\n\nVerify Unix timestamp units (seconds versus milliseconds) in both request and response payloads.\n\nTest leap days (February 29), month-end transitions (January 31) and New Year ISO week boundaries in automated tests.\n\nCheck daylight-saving spring-forward and fall-back transitions using named IANA time zone identifiers.\n\nVerify that database drivers and browser clients agree on both stored values and rendered local dates.\n\nConfirm that missing, malformed or out-of-range dates return explicit validation errors instead of silently falling back to the epoch or current time.\n\nKeep a documented sample payload for each date representation in your repository tests so new contributors preserve consistent formats when adding endpoints. Review those fixtures during API versioning changes so backward-compatible formatting guarantees remain intact across web, mobile and scheduled background jobs. Keeping a single shared timezone test matrix also helps catch subtle differences when servers run inside containers with minimal locale data."
      ],
      [
        "Frequently asked questions",
        "Should I store all dates in UTC? Store past and real-time event instants in UTC. For future local appointments, store the intended local date-time together with its IANA time zone so future government DST rule changes do not shift the meeting.\n\nWhy did a birthday shift one day earlier for some users? The client likely parsed a date-only string as midnight UTC and rendered it in a negative UTC offset time zone. Keep date-only strings free of time zone conversion.\n\nWhat is the difference between an offset and a time zone? An offset like +05:00 is a fixed number of hours from UTC at one instant. A time zone like Europe/Berlin is a region with historical and seasonal offset rules.\n\nWhy is January 1 sometimes in week 52 or 53 of the previous year? ISO 8601 weeks start on Monday, and week 1 is the week containing the first Thursday of the year. Early January days before that week belong to the preceding ISO week-year.\n\nHow do I safely calculate the number of days between two dates? Subtract calendar dates using a date-only library in UTC or a dedicated calendar type so daylight-saving 23-hour and 25-hour days do not produce fractional rounding errors."
      ],
      [
        "Design a fixture with distinct concepts",
        "An API may return a booking's calendar date, a meeting's start instant and a duration. Keep them separate in the data model: a date such as 2026-07-01 is not by itself an instant, while a timestamp with an explicit UTC offset describes an instant. A duration value also needs a unit. Use known test values such as Unix seconds 0, which denotes the 1970-01-01T00:00:00Z epoch. Unix milliseconds 1000 is one second after the same epoch, not 1000 seconds.\n\nTest a timestamp at the boundary of the relevant calendar day and verify the expected display in at least two time zones. Don't create a date by simply removing the time zone from a timestamp if the destination needs the original instant. For an appointment labeled with a local wall-clock time, confirm the actual time zone and how the application handles repeated or nonexistent local times."
      ],
      [
        "Assert the receiving application's behavior",
        "Store a small set of synthetic API payloads alongside tests, including a valid UTC value, a value with an explicit offset, an invalid date and a missing optional field. Check both serialization and parsing in the target runtime. A calculator can help inspect a value, but the application must decide whether a missing offset is acceptable or must be rejected. Include the expected calendar display as well as the stored instant when testing user-visible behavior. Test date-only fields separately to prevent midnight conversion from unexpectedly moving birthdays or scheduling dates to a different day."
      ]
    ],
    "tools": [
      "timestamp",
      "date-calculator",
      "iso-week",
      "json-formatter"
    ]
  },
  {
    "slug": "qr-code-campaign-checklist",
    "title": "Plan QR campaign destinations and pre-launch checks",
    "category": "Creative",
    "intro": "A practical pre-print checklist for menus, posters and product information cards.",
    "sections": [
      [
        "Decide what the scan should do",
        "A restaurant menu, event poster and product card have different destinations. Start with a stable HTTPS page that works on a phone. If the destination might change, use a redirect under your control and maintain it for as long as the printed material is in circulation. A clear call to action beside the printed code also tells visitors what page will open before they point their camera."
      ],
      [
        "Inspect the destination before encoding",
        "For a fictional campaign URL https://example.com/menu?source=poster, confirm the domain, path and parameter separately. Encode parameter values when they contain spaces or reserved characters. Do not put private access tokens or customer identifiers into a publicly printed code."
      ],
      [
        "Generate a simple test asset",
        "Generate the code using the final URL rather than a temporary preview address. Keep strong contrast and a clear quiet zone around the symbol. A decorative logo or background can reduce readability if it obscures important modules. Longer URLs may produce denser symbols."
      ],
      [
        "Test the physical result",
        "Print a single proof at the intended size. Scan it using more than one phone, at realistic distances and under ordinary lighting. A code that scans from a large desktop preview may fail on a small glossy label. Check that the opened page is the intended destination, not merely that a scanner recognizes the symbol."
      ],
      [
        "Measure without misleading visitors",
        "If campaign attribution is needed, use a descriptive campaign parameter and respect applicable privacy requirements. A scan is not necessarily a purchase or a unique person. Do not use deceptive redirects or encourage visitors to click advertising as part of the scan workflow."
      ],
      [
        "Keep a maintenance record",
        "Record the encoded URL, artwork version and print date. Periodically check that the destination still works. A static printed code cannot be edited remotely; only a destination or redirect that you control can be changed after printing."
      ],
      [
        "Verify the destination lifecycle",
        "Before printing a campaign code, confirm that its destination will remain available for the expected campaign period. Test redirects and mobile rendering. If analytics are used, avoid embedding personal identifiers in the URL and document the relevant privacy requirements."
      ],
      [
        "Step-by-step QR campaign workflow with MCKI tools",
        "First, construct and inspect the exact destination URL using MCKI's URL Parser and URL Encoder. Confirm the scheme is HTTPS, the domain is your canonical host, and any query parameter containing spaces, ampersands or non-ASCII characters is percent-encoded cleanly without double-encoding existing values.\n\nSecond, generate the code with the QR Generator using a high enough error-correction level if the print surface may suffer wear, folds or mild dirt—remembering that higher error correction increases symbol density. Export a crisp high-resolution PNG or vector SVG for print templates.\n\nThird, verify the exported image directly with the QR Decoder before handing it off to a designer or printer. Decoding the saved file confirms that no typo slipped into the generation step and that the exact URL matches your approved campaign spreadsheet.\n\nFourth, inspect the exported raster file with the Image Inspector to confirm pixel dimensions are sufficient for the target print size (for example, large enough for sharp edges at 300 PPI without blurry interpolation). Print a single paper proof at actual scale and scan it across at least two different phone camera apps before approving a full print run."
      ],
      [
        "Worked example: launching a poster and table-card QR campaign",
        "Suppose a neighborhood cafe prints 200 laminated table cards and 10 window posters directing visitors to a seasonal menu page with campaign attribution. The draft URL includes a space in a query value: https://example.com/menu?source=table card&campaign=autumn 2026.\n\nFirst, the marketing coordinator runs the draft through URL Parser and sees that the unencoded spaces could split or break the link in some older scanners. Running the query values through URL Encoder produces a clean URL using percent-encoded spaces while preserving the original path and HTTPS scheme.\n\nSecond, the coordinator generates a high-contrast black-on-white code in QR Generator with a generous quiet zone margin, saving the table-card export. Running that exact saved file through QR Decoder confirms the decoded string matches the approved destination character for character. Third, checking the image in Image Inspector verifies it is sharp enough for the 2.5 cm printed box on the table card. Finally, printing one proof reveals that glare from the glossy laminate slows down camera focus under warm overhead lights, prompting a switch to matte lamination before the full 200-card run."
      ],
      [
        "Common mistakes and troubleshooting",
        "The most costly QR mistake is printing a code that points to a staging domain, a temporary shortener account that later expires, or a URL with a typo. Because printed ink cannot be patched, always verify the decoded URL and own the domain behind any redirect.\n\nAnother frequent error is inverting colors—placing light dots on a dark background—or placing a decorative pattern behind the quiet zone. Many older phone camera apps and dedicated scanners fail completely on inverted codes or cramped borders.\n\nDesigners also make codes too small for their viewing distance or pack excessively long URLs with tracking parameters into a tiny badge. As URL length grows, modules become smaller and harder to focus on. Keep URLs concise and scale the printed code up for posters meant to be scanned from across a room."
      ],
      [
        "Limitations and appropriate alternatives",
        "Static QR codes generated client-side encode the literal URL directly into the pattern. They do not expire on their own, carry no ongoing third-party fee and work forever—provided the target server keeps serving that URL. However, you cannot change the encoded string inside an already printed static code.\n\nIf you expect the destination URL to change regularly, point the static QR code to a clean, permanent path on your own domain (such as https://example.com/go/menu) that performs a standard HTTP redirect to the current destination. That gives you dynamic control without relying on third-party QR subscription platforms that may inject interstitial ads or shut down."
      ],
      [
        "Practical verification checklist",
        "Confirm the final URL uses HTTPS, points to a domain you control and has properly encoded query parameters.\n\nVerify the decoded output of the saved QR asset matches the approved URL character for character.\n\nCheck that pixel dimensions, contrast and quiet-zone margins remain crisp at the final print size.\n\nTest a physical printed proof with multiple phones under realistic lighting and viewing distance.\n\nRecord the destination URL, asset version, print date and redirect owner in your campaign log.\n\nTest the landing page itself on a mobile connection after scanning to confirm the target page loads quickly, renders legibly without horizontal scrolling and requires no unexpected logins or pop-ups.\n\nConfirm that removing any temporary campaign redirect is only scheduled after all printed materials carrying that QR code have been retired or replaced."
      ],
      [
        "Frequently asked questions",
        "How small can I print a QR code? There is no single universal minimum, because module density depends on URL length and printing sharpness. Always print a proof at the exact target size and test it at the expected scanning distance.\n\nShould I use a third-party URL shortener for printed QR codes? Prefer a short, permanent path on your own domain so you retain full control over uptime, HTTPS certificates and future redirects without risking link expiration.\n\nWhy does my QR code scan on screen but fail on paper? Screen backlighting provides ideal contrast, whereas paper introduces glare, ink bleed, curves and shadows. Check quiet-zone margins, matte finishes and larger print dimensions.\n\nIs it safe to encode a private link or promo token in a public poster QR code? No. Anyone who photographs or decodes the poster can copy and share the exact URL. Keep secrets and single-use tokens out of public print campaigns.\n\nWhen should I regenerate a QR code with higher error correction? Consider higher error correction for challenging print conditions, but account for the resulting symbol density at a fixed print size. Verify module clarity and the decoded payload on a physical proof rather than assuming a higher level guarantees readability."
      ],
      [
        "Build a destination that can be tested without tracking people",
        "Suppose you print a flyer for a fictional open day. Start with the public information page address and open it in a mobile browser before encoding it. If you want to distinguish the flyer from a newsletter, use the UTM builder to add a fictional campaign source and medium, then examine the resulting URL and confirm that existing nontracking query values are retained. Use an understandable page with the event details rather than a chain of unrelated redirects.\n\nGenerate a small QR sample from that address, then decode the saved asset to compare its contents with the intended URL. Do this before adding it to a design template. Test the printed proof at the expected distance and under ordinary lighting; a successful on-screen scan does not guarantee a successful scan on a glossy or folded surface. Retain a clean version of the asset in case the surrounding design changes."
      ],
      [
        "Define a maintenance and failure plan",
        "Once printed, the QR image continues to encode the same destination. If you change the website route, preserve an appropriate redirect or replace the physical material when practical. Check the destination periodically and make sure the page is useful without requiring unexpected personal information. A scan or a visit is not proof that a person understood the offer or intended to purchase. Where you use campaign measurement, review your privacy requirements and avoid embedding personal identifiers in the printed audience-wide URL. Keep a simple record of the destination, asset version and publication date so a broken campaign can be diagnosed later."
      ]
    ],
    "tools": [
      "qr-generator",
      "qr-decoder",
      "url-parser",
      "url-encoder",
      "image-inspector"
    ]
  },
  {
    "slug": "json-contract-testing",
    "title": "Test JSON API contracts with schema and type fixtures",
    "category": "Development",
    "intro": "Build positive and negative API test cases that distinguish valid JSON from valid business data.",
    "sections": [
      [
        "Start with the contract",
        "Suppose an order API expects a string orderId, an integer quantity and an optional note. Write a fictional valid payload before testing invalid cases. The value \"0017\" must remain a string if leading zeros matter. A formatter alone cannot enforce this requirement. Defining the contract before coding also prevents client and server teams from inventing incompatible assumptions about optional fields, enums or numeric precision."
      ],
      [
        "Build a negative test set",
        "Try a missing quantity, a null quantity, a decimal quantity and a string containing digits. These cases are all different from malformed JSON. Decide which should be rejected by the documented API contract rather than relying on automatic type conversion."
      ],
      [
        "Inspect nested records",
        "For an order containing items, use a JSONPath expression such as $.items[*].quantity to inspect quantities without manually reading every property. Compare two payloads with a diff when a client update changes the structure."
      ],
      [
        "Check the generated schema",
        "A schema inferred from one sample cannot know all optional fields, allowed ranges or business rules. Add explicit constraints from the actual API specification and test the schema against both valid and invalid samples."
      ],
      [
        "Verify the server",
        "Send the synthetic cases to a test environment. Confirm the HTTP status, validation response and absence of unintended database changes. Keep production tokens and customer information out of examples."
      ],
      [
        "Test missing versus null",
        "A missing property and a property explicitly set to null are distinct JSON states. Add fixtures for both, along with an empty string and a wrong data type. Check the contract validator and the receiving application because business rules can be stricter than syntax."
      ],
      [
        "Test the distinction between undefined data and the wrong type",
        "Consider an inventory endpoint expected to return objects with id as a string and quantity as an integer. Prepare a valid fixture {\"id\":\"001\",\"quantity\":3}, then invalid fixtures {\"id\":1,\"quantity\":3}, {\"id\":\"001\",\"quantity\":\"3\"} and {\"id\":\"001\"}. Format them first and use JSON Diff to see exactly what changed. The identifier's leading zeros are preserved only when the value is a string. A JSON document can parse correctly while still violating the API contract.\n\nUse the schema generator on a small representative example and review the generated types before testing the other fixtures. The generated schema is an inference from observed input, not a statement of every valid response. Add required fields and constraints from your actual contract rather than assuming the example is complete. Where a feature or schema keyword is not supported by the local validator, use the target application's established validation library."
      ],
      [
        "Step-by-step contract testing workflow with MCKI tools",
        "First, create a clean canonical fixture using fictional values and format it in MCKI's JSON Formatter. Confirm there are no trailing commas, unescaped quotes or accidental JavaScript literal syntax. Keep the fixture small enough that a reviewer can scan every field in seconds.\n\nSecond, generate a baseline schema draft in the JSON Schema Generator from your representative valid payload. Treat that output as a starting template rather than a finished specification: manually tighten integer ranges, add enum values for status fields, mark truly optional fields and decide whether additionalProperties should be allowed or rejected.\n\nThird, create a paired set of modified payloads—one representing an allowed backward-compatible addition and others representing breaking changes—and compare them against the baseline using JSON Diff. Highlight every type shift, renamed key, missing required field and array-versus-object change.\n\nFourth, query deeply nested arrays and conditional branches with JSONPath expressions such as $.orders[*].items[*].sku. Verify that extracted values match the intended business rules across both single-item and empty-array cases before committing the fixtures into your automated test suite."
      ],
      [
        "Worked example: catching a breaking API change before release",
        "Imagine a shipping service preparing version 2 of its tracking endpoint. Version 1 returns orderId as string \"00941\", status as \"in_transit\", packages as an array of objects, and weightKg as a number 2.5. During review, a developer accidentally serializes weightKg as the string \"2.5\", omits packages when empty instead of returning an empty array, and changes orderId to the integer 941.\n\nFirst, an engineer checks both synthetic payloads in JSON Formatter—both are syntactically valid JSON, so a basic parse check passes without warning. Next, comparing the version 1 and version 2 fixtures in JSON Diff immediately flags all three breaking differences: orderId changed from string to number (losing leading zeros), weightKg changed from number to string (breaking arithmetic in clients), and packages disappeared instead of remaining an empty array.\n\nThird, running the version 1 draft through JSON Schema Generator and adding explicit type, required and array constraints can detect the structural regressions covered by those constraints when a compatible validator runs against the fixtures. Finally, running $.packages[*].trackingNumber in JSONPath confirms the empty-array case behaves predictably instead of throwing a null-reference error in client code. Fixing the serializer before deployment prevents every downstream mobile and web consumer from breaking."
      ],
      [
        "Common mistakes and troubleshooting",
        "The most frequent contract-testing mistake is trusting an inferred schema without editing it. If your single sample happens to contain a non-null string for an optional note field, an inferred schema may describe note as a required string—causing valid records with null or omitted notes to fail validation later.\n\nAnother common error is treating HTTP 200 OK as proof that the contract holds. Some APIs return structured error objects or empty arrays inside a 200 response. Always validate the response schema and business-meaningful fields, not just the status code.\n\nTeams also run into subtle mismatches when testing against mocked responses that drifted away from the real server output. Keep your shared contract fixtures close to both the backend tests and frontend consumer tests so a serializer update triggers a test failure immediately."
      ],
      [
        "Limitations and appropriate alternatives",
        "JSON Schema and browser-based diff tools validate document structure, types and basic value patterns. They cannot generally verify authorization rules, uniqueness across external records, database referential integrity or side effects such as whether a payment was actually captured.\n\nIn production engineering teams, pair local fixture design with automated contract validation in CI—using libraries such as Ajv, Zod, Pydantic or OpenAPI validators matching your runtime—and verify that your schema dialect (for example, Draft 2020-12 versus Draft-07) is identical across tools. For cross-service evolution, consider consumer-driven contract testing frameworks."
      ],
      [
        "Practical verification checklist",
        "Confirm every fixture uses synthetic, non-sensitive values while preserving realistic data types and leading zeros.\n\nVerify both positive (valid) and negative (wrong type, missing required, explicit null, empty string, boundary value) fixtures are included.\n\nCheck that inferred JSON Schemas have been reviewed for required fields, nullability, numeric ranges and additionalProperties.\n\nCompare old and new API responses with JSON Diff to identify silent type changes or removed fields.\n\nRun contract tests against the exact serialization library and validator dialect used in production.\n\nRecord any intentional breaking change in a versioned migration note and test both old and new clients against representative fixtures during the rollout window.\n\nInclude at least one empty-array fixture, one large-integer identifier fixture and one Unicode string fixture so edge-case parsing behaviors surface before deployment.\n\nVerify that validation errors returned by your API identify the failing property name and reason cleanly without leaking internal stack traces, SQL errors or environment configuration details."
      ],
      [
        "Frequently asked questions",
        "Is valid JSON automatically valid API data? No. JSON validity only confirms syntax like quotes, commas and braces. A contract test confirms required fields, exact types, allowed ranges and structural rules.\n\nShould I reject unknown extra fields in an API response? Be careful on clients: allowing unknown optional fields usually makes future backward-compatible server additions safer, while strict request validation on the server helps catch client typos.\n\nWhy does an empty array behave differently from a missing property? Clients often iterate directly over an expected array field; if the property is absent or null instead of [], iteration code can crash unless guarded explicitly.\n\nCan JSONPath replace schema validation? No. JSONPath is great for locating and inspecting values inside nested payloads, whereas a schema validator checks the constraints actually expressed in the schema and supported by the validator.\n\nHow should I handle numeric identifiers that exceed JavaScript's safe integer range? Serialize database IDs larger than 9,007,199,254,740,991 as JSON strings and enforce that type in your schema. Parsing them as standard JavaScript numbers silently rounds the trailing digits.\n\nShould API error responses follow a contract schema too? Yes. Clients frequently crash when an unexpected error body arrives during outages or rate limits, so define and test a consistent error schema alongside your success payloads."
      ],
      [
        "Document intentional compatible changes",
        "If a release adds an optional description field to the response, compare the previous and new examples and note what existing consumers are expected to do with unknown fields. If it changes quantity from an integer to a string, treat the difference as a potentially breaking change and test client parsing. Structural comparison helps expose observed changes but cannot decide semantic compatibility on its own. Store the representative fixtures as automated regression tests and run them against the API or client implementation. Use fictional values rather than real access tokens, customer data or entire production logs.\n\nWhen deprecating a field, document its deprecation and preserve the existing compatibility guarantees; making a required response field optional can itself break consumers. Track real consumer traffic against older contract versions where privacy policies permit, and publish a clear migration example showing the before and after JSON payload side by side. Gradual contract transitions give dependent teams time to update parsers, run their own fixture suites and verify zero silent regressions. Documenting the exact deprecation date and replacement field in release notes avoids surprise breakage after the transition window closes."
      ]
    ],
    "tools": [
      "json-formatter",
      "json-diff",
      "json-schema-generator",
      "jsonpath"
    ]
  },
  {
    "slug": "password-storage-basics",
    "title": "Understand password hashing before building a login system",
    "category": "Security",
    "intro": "Learn how salted password hashes, verification and server-side cost settings fit into a secure login workflow.",
    "sections": [
      [
        "Separate storage from transport",
        "A login system needs protected transport and secure password storage. HTTPS does not replace password hashing, and hashing does not replace HTTPS. A reversible encoding such as Base64 is not a password protection mechanism. Treat transport encryption, server-side hashing and session management as independent layers that must each hold up under review."
      ],
      [
        "Use a fictional test password",
        "Hash the same invented password twice with bcrypt. Different salts normally produce different stored strings. A verification function uses the stored parameters to check a candidate; generating a fresh hash and comparing strings is not the correct approach."
      ],
      [
        "Choose settings for the server",
        "Password hashing is deliberately expensive. Benchmark an appropriate cost on the deployment hardware and consider denial-of-service limits. Bcrypt has a byte-length limit; check the library behavior. For new systems consider current guidance on dedicated password hashing algorithms."
      ],
      [
        "Do not confuse strength with safety",
        "A long password can still be compromised through reuse or phishing. A strength estimator cannot establish that a password has never leaked. Encourage unique passwords and suitable multifactor authentication."
      ],
      [
        "Review the complete login flow",
        "Use a reviewed authentication library, rate limiting and secure session handling. Never paste real passwords or signing keys into a public demonstration. Test account recovery and error handling separately from password hashing."
      ],
      [
        "Plan for migration",
        "When changing password hashing parameters, a service can verify an existing hash and upgrade it after a successful login. Use a maintained password-hashing library and its documented verification function. Never store plaintext passwords or log them during migration."
      ],
      [
        "Create a fictional registration and login test",
        "Use a test-only phrase rather than an existing account password. A registration implementation should pass it to its chosen password-hashing library, store only the appropriate derived record and check a subsequent login using the library's verification function. Try both the matching phrase and an incorrect phrase and confirm that the verification result is correct. Repeating password hashing can produce a different stored representation because password-hashing schemes normally use a salt; the ability to verify the correct phrase is the important test, not whether two strings are identical.\n\nDo not replace the application's password-storage design with a general-purpose file hash simply because that hash is easy to generate. The exact password-hashing configuration should be chosen and reviewed for the current deployment environment. Measure resource usage using load tests and avoid placing real secret values into an example, source repository or diagnostic screenshot."
      ],
      [
        "Step-by-step hands-on learning workflow with MCKI tools",
        "First, generate a completely fictional test passphrase with MCKI's Random String Generator so you never experiment with a real personal or company credential. For demonstration, a fictional 16-character string can serve as a test fixture; do not assume the generator is suitable for real credentials.\n\nSecond, inspect how length and character diversity affect rough entropy estimates using the Password Strength checker. Compare a short complex string like Tr0ub4dor against a longer four-word random passphrase to explore how length and unpredictability affect guessability; a predictable long phrase can still be weak.\n\nThird, compare a fast general-purpose hash with a dedicated password hash. Run the synthetic test string through the Hash Generator with SHA-256 and note that hashing it twice produces the exact same digest instantaneously. Now run the same synthetic string through the Bcrypt tool twice and notice two critical differences: each output is noticeably slower to compute, and each string is different because bcrypt embeds a unique random salt directly into its output format.\n\nFourth, inspect the anatomy of a bcrypt hash string—version prefix, cost factor, salt and derived hash—so you understand how a server's verify function reads the stored salt and cost parameter to validate a login attempt without storing the salt in a separate manual field."
      ],
      [
        "Worked example: tracing registration, verification and cost upgrades",
        "Imagine building a small internal portal with Node.js or Python. During registration, the server accepts a synthetic user's password over HTTPS, enforces a sensible minimum length and rejects known common phrases. It passes the raw password to bcrypt (cost factor 12 as a starting benchmark on target hardware) and stores only the resulting self-contained hash string in the database.\n\nTwo weeks later, the user logs in with the same phrase. Instead of calling a fresh hash generator with a new random salt and comparing strings—which would almost always fail—the server calls the library's verify function, passing the candidate password and the stored bcrypt string. The library extracts the embedded salt and cost, recomputes the derived value and performs a constant-time comparison.\n\nLater, if the team raises the cost factor from 12 to 13 after upgrading servers, existing users are not locked out. Upon a successful login that verifies against cost 12, the server checks the stored cost prefix, immediately re-hashes the validated password at cost 13 with a new salt and updates the database record transparently. No user passwords ever need to be stored in plaintext or reset."
      ],
      [
        "Common mistakes and troubleshooting",
        "The single most dangerous password-storage mistake is using a fast unkeyed hash such as MD5, SHA-1 or plain SHA-256—even with a salt. Specialized hardware can evaluate fast hashes at high rates, depending on hardware and implementation, allowing attackers who steal a database dump to crack weak and moderate passwords rapidly.\n\nAnother frequent bug is forgetting bcrypt's 72-byte input limit. Many bcrypt implementations silently truncate passwords longer than 72 UTF-8 bytes, meaning two different long passphrases sharing the first 72 bytes could verify as identical. Always verify how your chosen library handles long or multi-byte Unicode inputs.\n\nDevelopers also inadvertently leak passwords inside structured request logs, exception trackers or validation error responses. Always configure log redaction for password, authorization and cookie fields before deploying authentication endpoints."
      ],
      [
        "Limitations and appropriate alternatives",
        "Browser-based bcrypt and password-strength tools are strictly for learning, testing synthetic fixtures and inspecting hash formats. Real authentication must always execute password hashing on a trusted server or dedicated identity provider over HTTPS—never rely on client-side hashing as a substitute for server-side hashing.\n\nFor greenfield applications, evaluate current OWASP guidance recommending memory-hard algorithms such as Argon2id (with tuned memory, iteration and parallelism parameters) or scrypt when Argon2id is unavailable; bcrypt is primarily a legacy-system option. Whenever practical, adopt a mature, actively maintained identity platform or authentication framework that already handles multifactor authentication, rate limiting, account lockout and breach detection."
      ],
      [
        "Practical verification checklist",
        "Confirm all experiments and unit tests use synthetic passwords generated solely for testing.\n\nVerify the server uses a dedicated slow password-hashing algorithm (Argon2id, scrypt or bcrypt) with unique per-password salts.\n\nCheck that login verification uses the library's built-in constant-time verify function rather than naive string equality on freshly generated hashes.\n\nConfirm long-password byte limits and Unicode normalization rules are documented and tested.\n\nVerify that request logs, error traces and password-reset flows never record or echo plaintext passwords.\n\nBenchmark your chosen cost factor on actual production hardware so legitimate logins stay responsive while offline guessing remains expensive.\n\nTest an account-migration path that verifies an older cost factor on login and transparently upgrades the stored hash without storing plaintext credentials."
      ],
      [
        "Frequently asked questions",
        "Why does bcrypt return a different string every time I hash the same password? Each run generates a fresh random salt so identical passwords used by two different accounts produce completely different stored hashes, blocking precomputed rainbow tables.\n\nCan I use SHA-256 if I add a unique salt to every password? No. Even salted SHA-256 is far too fast on commodity GPUs compared with deliberately slow, memory-hard password-hashing functions.\n\nWhat should I do if a password is longer than 72 bytes with bcrypt? Check your library's documentation—some reject inputs over 72 bytes, while others silently truncate them. For new projects, Argon2id avoids this 72-byte constraint altogether.\n\nDoes strong password hashing protect against credential stuffing? Only partially. If a user reuses a password leaked from another site, attackers can try it directly against your login form—making rate limiting, breached-password checks and multifactor authentication essential.\n\nShould I pepper passwords with a server-side secret in addition to salting them? An application-wide pepper stored in a separate secrets vault or HSM adds defense in depth if a database dump leaks without application secrets, though it requires careful key rotation planning and never replaces unique per-password salts.\n\nWhy must login endpoints return generic failure messages? Reporting whether the email exists or only the password was wrong allows attackers to enumerate registered accounts. Return a uniform error response for invalid credentials while recording detailed reasons strictly inside protected internal logs."
      ],
      [
        "Include the recovery and logging paths in review",
        "Look at the parts of the application surrounding verification, especially password reset, session handling, error messages and logs. A strong password hash alone cannot prevent disclosure through a log entry, an insecure reset workflow or an exposed session. Check that your automated tests exercise unsuccessful logins and recovery without returning secrets in debug output. Treat strength meters as approximate guidance rather than proof that a password is unique or uncompromised. If you inherit an existing user database, develop a migration plan with the appropriate application and security review rather than exporting the password records into a browser tool.\n\nPassword-reset tokens themselves should be generated with a cryptographically secure random source, stored hashed rather than in plaintext, scoped to a single use and configured to expire promptly. After a user changes or resets a password, invalidate existing active sessions and notify the account holder so unauthorized access cannot linger silently behind an old session cookie. Keep password-reset responses uniform whether or not the email address exists, preventing attackers from mapping registered accounts through reset forms. Rate-limit both login and reset endpoints per IP and per account so automated guessing stays bounded."
      ]
    ],
    "tools": [
      "bcrypt",
      "password-strength",
      "random-string",
      "hash-generator"
    ]
  },
  {
    "slug": "responsive-icon-checklist",
    "title": "Prepare a favicon and app icon that remain readable at small sizes",
    "category": "Creative",
    "intro": "Create a recognizable browser favicon and app icon, then inspect the smallest exports and deployed references.",
    "sections": [
      [
        "Start with a simple mark",
        "A detailed company logo can look attractive on a large sign and become unreadable in a browser tab. Select a recognizable symbol with clear contrast. Keep a vector or high-resolution original rather than repeatedly resizing a tiny export. Removing tiny wordmarks, decorative shadows and hairline outlines almost always improves legibility inside a 16-pixel tab."
      ],
      [
        "Inspect the smallest size first",
        "Export a test at 16 and 32 pixels. View it at actual size instead of zooming in. If thin strokes disappear, simplify the mark or adjust spacing in the source artwork. Test it against both light and dark backgrounds."
      ],
      [
        "Respect platform differences",
        "A browser favicon and a mobile app icon have different requirements. Some platforms mask the outer edges of an icon or require particular background behavior. Check current target specifications before generating a final package."
      ],
      [
        "Verify the deployed files",
        "Inspect dimensions, format and transparency. Confirm the HTML references the correct icon and that the manifest uses the intended assets. Browser caching may retain an older favicon even after the file changes."
      ],
      [
        "Keep an asset record",
        "Retain the original artwork, export settings and licensing information. Test the live page in multiple browsers and on a mobile home screen when relevant. A successful export does not prove every platform will display it correctly."
      ],
      [
        "Check small-size legibility",
        "Inspect the icon at 16, 32 and 48 pixels. Thin strokes and tiny text may disappear even when the large source looks sharp. Test the icon against both light and dark backgrounds and confirm the exported dimensions and transparency."
      ],
      [
        "Design a symbol that survives downscaling",
        "Imagine a fictional calendar app with a detailed mark containing a calendar outline, three lines of writing and a tiny clock. Test the mark first at 16 and 32 pixels. If the clock becomes an indistinct spot or the lines merge, create a simpler small-size version of the same original symbol. A high-resolution source can produce a sharp raster file, but visual complexity still needs to be appropriate for the displayed size.\n\nUse a square source image with enough negative space for platform masks. Generate the required assets and inspect the actual pixel dimensions, transparency and file format. Test a background color similar to where each icon will appear. If a transparent mark disappears on a dark browser theme, adjust the original design rather than assuming the browser will add contrast. Keep a separately editable source so later changes do not require tracing a tiny exported image."
      ],
      [
        "Step-by-step icon generation workflow with MCKI tools",
        "First, inspect your master square logo file in MCKI's Image Inspector. Verify it is strictly square (1:1 aspect ratio), sufficiently high-resolution (at least 512 by 512 or 1024 by 1024 pixels for raster masters) and free of uneven margins that push the mark off-center when scaled down.\n\nSecond, generate browser-ready favicons with the Favicon Generator. Export the common sizes—such as 16x16, 32x32 and 48x48—and view each one at 100 percent actual size rather than zoomed in on a design canvas. What reads crisply at 400 percent zoom often collapses into gray noise in a real browser tab.\n\nThird, create mobile and installable app assets using the App Icon Generator. Confirm you include the larger touch-icon and web-manifest sizes (such as 180x180 for iOS touch icons and 192x192 / 512x512 for web app manifests) with padding appropriate to the platform and its maskable icon safe zone; verify the actual masked preview rather than assuming padding prevents all clipping.\n\nFourth, if a specific platform or legacy manifest requires PNG instead of WebP or JPEG, export clean conversions with the Image Converter and double-check dimensions, alpha transparency and file sizes in Image Inspector before committing them to your public directory."
      ],
      [
        "Worked example: fixing an unreadable browser tab and clipped home-screen icon",
        "Suppose a productivity web app launches using its full horizontal logo scaled into a square 1024-by-1024 PNG. On desktop browsers, the favicon shrinks to a tiny horizontal smudge in a 16-pixel tab; on Android and iOS home screens, the outer corners of the mark get chopped off by rounded masks.\n\nTo fix both issues cleanly, the designer extracts just the square monogram mark from the logo and checks it in Image Inspector to confirm clean centering at 512 by 512 pixels with no stray transparent padding on one side. Next, running that mark through the Favicon Generator creates crisp 16-pixel and 32-pixel exports. Testing them on both light and dark tab strips shows the dark navy monogram vanishes in dark mode, so the designer adds a high-contrast rounded tile background for the small exports.\n\nFor mobile devices, the designer runs the padded monogram through App Icon Generator to export 180x180, 192x192 and 512x512 PNG files, verifying safe margins inside a circular mask preview. Use Image Converter where its available format and size options match the required asset, then independently verify the exported PNG dimensions in Image Inspector. After deploying and clearing browser favicon cache, the tab icon and home-screen tile both read clearly at a glance."
      ],
      [
        "Common mistakes and troubleshooting",
        "A common mistake is putting full brand words inside a favicon. Even four or five letters become unreadable at 16 by 16 pixels. Use a single distinctive initial, geometric shape or simplified glyph for browser tabs.\n\nAnother frequent error is leaving an icon with transparent background and very dark ink without checking dark-mode browser tabs. Many browsers display favicons directly over a dark charcoal tab bar with no white backdrop, causing dark icons to disappear completely.\n\nDevelopers also get frustrated when an updated favicon does not appear immediately after deployment. Browsers cache favicons aggressively in a separate cache from regular page HTML. Test in a fresh private window, verify the linked URL returns HTTP 200 in developer tools, and append a version query string or new filename if needed during a rebrand."
      ],
      [
        "Limitations and appropriate alternatives",
        "Automated icon generators produce properly sized raster assets from a single source image, but they cannot redraw an overly intricate illustration into a clean minimal glyph. For professional brand identities, consider keeping a dedicated vector SVG favicon (which can even respond to prefers-color-scheme media queries in supporting browsers) alongside PNG fallbacks generated from simplified artwork.\n\nAlways verify final app-store icons and maskable PWA icons inside the target operating system's simulator, real device or developer preview tool, because OS corner radii and safe-zone rules evolve periodically."
      ],
      [
        "Practical verification checklist",
        "Confirm the master source graphic is square, high-resolution, properly centered and simplified for tiny display sizes.\n\nInspect 16x16 and 32x32 exports at actual pixel size over both light and dark browser-tab backgrounds.\n\nVerify mobile touch icons and manifest assets (180x180, 192x192, 512x512) include generous safe padding for circular or rounded masks.\n\nCheck that every HTML link tag and web app manifest path resolves to HTTP 200 with matching dimensions and MIME types.\n\nTest the live deployed site in a fresh private window and on at least one mobile home screen to bypass stale favicon caching.\n\nKeep the editable vector master and a short list of exported icon filenames in your repository so future redesigns update every platform target consistently without hunting for old assets.\n\nVerify that bookmark lists, search-engine result previews and pinned desktop tabs all display the mark with legible contrast and without unintended border clipping."
      ],
      [
        "Frequently asked questions",
        "What size should my master icon image be before generating favicons and app icons? Start with a crisp vector file or a square raster export of at least 512 by 512 pixels (1024 by 1024 if targeting native app stores) so every generated size scales downward cleanly.\n\nDo I still need PNG favicons if I use an SVG favicon? Yes. PNG and ICO fallbacks ensure crisp rendering across older browsers, bookmark bars, RSS readers and mobile shortcuts that do not fully support SVG favicons.\n\nWhy does my new favicon look blurry even after generating the right sizes? If the source image was stretched from a rectangle or already small before exporting, upscaling cannot recover sharp edges. Always start from a clean square high-resolution original.\n\nWhy did my Android home-screen icon clip my logo's edges? Maskable icons on Android crop into a circle, squircle or teardrop shape depending on the launcher. Keep key artwork inside the central safe zone with extra background padding.\n\nWhat MIME type should a web server send for SVG, PNG and ICO favicons? Serve SVG icons as image/svg+xml, PNG icons as image/png and legacy ICO files as image/x-icon or image/vnd.microsoft.icon so every browser recognizes the resource reliably without falling back to guesswork."
      ],
      [
        "Test deployment in context",
        "Place the generated favicon references into the site template and inspect the real browser tab after deployment. Cached icons can make old and new releases look inconsistent, so use a controlled reload and verify the requested asset URL in developer tools. For installable web apps, check the manifest and the actual mask or background on supported target devices. A generated file whose dimensions match a preset is not proof that every platform will use it. Store the intended formats and dimensions with the source artwork, then check small and large variants independently when rebranding or changing the site theme.\n\nAlso remember that browsers may automatically request /favicon.ico at the root path even if your HTML specifies PNG or SVG link tags. Providing a small valid fallback file at that root path prevents noisy 404 entries in server logs and ensures legacy bookmarks, embedded readers and webviews display a clean mark. Updating the file hash or query string after a redesign also helps browsers refresh the cached icon promptly."
      ]
    ],
    "tools": [
      "favicon-generator",
      "app-icon",
      "image-converter",
      "image-inspector"
    ]
  },
  {
    "slug": "loan-estimate-comparison",
    "title": "Compare loan estimates without focusing only on monthly payments",
    "category": "Calculators",
    "intro": "Compare two fictional fixed-rate repayment schedules and understand how term length affects total borrowing cost.",
    "sections": [
      [
        "Write down the assumptions",
        "For a fictional loan of 10000 at a fixed annual nominal rate of 6%, compare 24 and 48 monthly payments. Assume no fees and ordinary monthly amortization. Real lenders may use different conventions or charge additional costs. Documenting the principal, rate type, compounding frequency, term length and fee assumptions before calculating makes it obvious whether two offers are genuinely comparable or structured on different baselines."
      ],
      [
        "Understand the trade-off",
        "Under these assumptions the 24-month payment is about 443.21 and the 48-month payment about 234.85. The longer term lowers the monthly obligation but increases total interest. Use the same principal and rate when comparing terms. Cash-flow comfort each month matters, yet looking strictly at the monthly installment conceals how much extra interest you pay for stretching repayment over extra years."
      ],
      [
        "Check total repayment",
        "Multiply the estimated payment by the number of payments, allowing for rounding and the final installment. The shorter example totals roughly 10637 and the longer roughly 11273. A small monthly difference can accumulate over years. Always separate principal repaid from total interest paid and upfront fees so every dollar or currency unit is accounted for clearly."
      ],
      [
        "Account for missing costs",
        "Origination fees, insurance, taxes, variable rates and early repayment conditions may change the actual cost. A calculator cannot infer these from a nominal interest rate alone. Compare the lender's documented total cost and payment schedule. Two offers with identical monthly payments can carry sharply different total costs once closing charges, mandatory protection plans or prepayment penalties are added."
      ],
      [
        "Use the estimate appropriately",
        "Treat the result as a planning example rather than a quotation or eligibility decision. Verify the currency, rate period and term units. If the loan has irregular payments or a balloon balance, a standard amortization estimate may not apply."
      ],
      [
        "Compare equal assumptions",
        "Compare offers using the same principal, term and payment frequency. A lower monthly payment can result from a longer term and higher total interest. Include known fees separately and verify whether the quoted rate is nominal or effective before comparing estimates."
      ],
      [
        "Step-by-step loan comparison workflow with MCKI calculators",
        "First, enter each scenario into MCKI's Loan Calculator using identical principal amounts and clearly recorded annual nominal interest rates. Record the estimated monthly payment, total interest and total repayment for each term length side by side rather than overwriting your first calculation.\n\nSecond, use the Percentage Calculator to express differences in plain terms that make trade-offs obvious. For instance, calculate the percentage increase in total interest when moving from a shorter term to a longer term, or compute an origination fee as a percentage of the borrowed principal so you can compare percentage-based and flat-fee offers on equal footing.\n\nThird, use the Web Calculator to combine items that a standard fixed-rate amortization formula leaves out—such as adding an upfront application fee, subtracting a planned down payment or comparing total out-of-pocket cash required over the full term. Keeping a written line-by-line worksheet protects you from rounding errors and forgotten one-time charges.\n\nFourth, review how interest compounds and whether the quote uses a nominal annual rate or an effective annual percentage rate (APR) that incorporates mandatory fees. Even a modest half-percentage-point difference or a one-time processing charge can shift which offer costs less overall."
      ],
      [
        "Worked example: comparing a 36-month offer against a 60-month offer",
        "Suppose a fictional small business wants to borrow 20,000 for equipment and receives two written estimates. Offer A is 36 monthly payments at a 7% fixed annual nominal rate with a 200 flat origination fee. Offer B is 60 monthly payments at a 7% fixed annual nominal rate with no origination fee.\n\nRunning Offer A in the Loan Calculator gives an estimated monthly payment of about 617.54, totaling roughly 22,232 in scheduled payments (about 2,232 in interest) plus the 200 upfront fee for a combined cost of about 22,432. Running Offer B gives a much lower monthly payment of about 396.02, totaling roughly 23,761 in scheduled payments (about 3,761 in interest) with zero origination fee.\n\nChecking the difference in the Web Calculator and Percentage Calculator highlights the real trade-off: Offer B reduces the monthly cash-flow commitment by roughly 221.52 per month (about 35.9% lower), but adds roughly 1,329 in total cost compared with Offer A even after accounting for Offer A's 200 fee. Seeing both numbers together lets the borrower decide deliberately whether monthly flexibility justifies the extra total cost."
      ],
      [
        "Common mistakes and troubleshooting",
        "One frequent mistake is comparing a fixed-rate loan directly against a variable-rate or promotional-rate loan without modeling what happens after the introductory period ends. A teaser rate that resets higher after 12 months can produce an unpleasant payment jump if you assume the initial payment lasts the whole term.\n\nAnother common error is confusing nominal annual interest rate with effective annual rate or annual percentage rate (APR), which can include specified fees and is defined by applicable disclosure rules or mixing monthly and annual inputs. Entering a monthly rate of 0.5% into a field expecting an annual rate of 6% uses one-twelfth of the intended nominal annual rate and understates interest under these assumptions. Always inspect the unit label on every calculator field.\n\nBorrowers also overlook early-repayment penalties or rounding adjustments on the final installment. Multiplying a rounded monthly figure by 48 months can differ slightly from the lender's official amortization schedule because lenders adjust the final payment to bring the remaining balance exactly to zero."
      ],
      [
        "Limitations and appropriate alternatives",
        "Standard loan calculators illustrate level-payment, fixed-rate amortization with ordinary compounding. They cannot model taxes, escrow adjustments, credit insurance, daily simple-interest accrual differences, late-payment charges, interest-only draw periods or balloon balances due at maturity.\n\nBefore signing any credit agreement, rely on the lender's official legally mandated disclosure document and full amortization schedule rather than a planning calculator. If you are evaluating complex business financing, mortgages with adjustable terms or refinancing break-even dates, consult a qualified financial professional who can review the actual contract language and your broader cash-flow obligations."
      ],
      [
        "Practical verification checklist",
        "Confirm both estimates use the exact same principal, currency and payment frequency.\n\nRecord the monthly payment, number of payments, total interest and total repayment separately for every option.\n\nAdd upfront origination, processing and closing fees separately to compare true total out-of-pocket cost.\n\nVerify whether each quoted interest rate is fixed or variable, and nominal, effective annual, or APR as defined by the applicable disclosure rules.\n\nCheck early repayment rules, late-fee terms and final-installment rounding against the lender's official schedule.\n\nKeep a saved copy of your written comparison worksheet so you can verify any revised quote against the original assumptions before signing."
      ],
      [
        "Frequently asked questions",
        "Why does a lower monthly payment often cost more in total? Spreading the same principal over more months keeps a larger unpaid balance accruing interest for longer, raising cumulative interest even when the annual interest rate stays identical.\n\nDoes a 0% origination fee always mean a cheaper loan? No. As the worked example illustrates, a slightly higher rate or longer repayment period can easily outweigh a modest upfront fee over several years.\n\nWhy does multiplying my monthly payment by the term differ by a few cents from the total shown? Monthly installments are rounded to two decimal places for currency display. The lender reconciles cumulative fractional cents in the final installment.\n\nIs a loan calculator result a formal offer or eligibility check? No. Calculators show mathematical illustrations under simplified assumptions; actual rates, approval decisions and fees depend on the lender's underwriting and written contract."
      ],
      [
        "Use a plain fictional comparison worksheet",
        "Begin with a hypothetical loan amount and write down the nominal rate, repayment frequency and term for each estimate. Use the same currency and compare estimates containing the same fees and other assumptions when possible. An option that has a longer repayment period may show a smaller monthly payment even when more payments are required. Calculate the total of the scheduled payments rather than choosing solely from the smallest displayed monthly figure.\n\nA simplified calculator can help illustrate a fixed payment schedule, but it cannot infer undocumented costs, late charges, eligibility, balloon payments or variable-rate changes. If the lender provides an official payment schedule, compare its stated schedule with the calculator's assumed frequency and rate period. A difference should prompt a review of the assumptions, not an allegation that the lender's figure is necessarily wrong."
      ],
      [
        "Check rounding and communicate uncertainty",
        "Record the displayed monthly payment and the number of scheduled payments. A rounded displayed installment multiplied by the term may differ slightly from the reported total because the final payment or calculation precision can vary. Compare principal, interest and any known upfront or periodic fees separately, rather than combining unlike figures into one opaque number. Treat the result as an educational estimate; actual borrowing decisions depend on the formal terms and your circumstances. If comparing offers, ask for documented terms and evaluate them on consistent assumptions before relying on the estimate.\n\nAnother practical habit is checking how an extra principal payment affects the schedule when the lender permits penalty-free prepayments. Even modest additional amounts applied directly to principal early in the term reduce the balance that compounds in subsequent months. Confirm directly with the lender whether extra payments reduce principal immediately or are held aside to advance future due dates, because those two policies produce very different long-term interest savings. Writing down both the lender's answers and your own calculated totals gives you a calm, objective reference before signing any agreement. Taking ten minutes to check those figures side by side protects against focusing on monthly affordability while overlooking a large long-term interest gap."
      ]
    ],
    "tools": [
      "loan-calculator",
      "percentage-calculator",
      "web-calculator"
    ]
  },
  {
    "slug": "markdown-publishing-review",
    "title": "Review Markdown before publishing documentation",
    "category": "Writing",
    "intro": "Check headings, tables, links and HTML safety before releasing Markdown documentation.",
    "sections": [
      [
        "Use a small representative document",
        "Create a sample containing a heading, a list, a link, a code block and a table. Include a literal pipe inside a table cell and an ampersand in ordinary text. This exposes rendering differences that a plain paragraph will not reveal. Catching dialect quirks on a small fixture prevents broken formatting from spreading silently across dozens of documentation pages."
      ],
      [
        "Check the target renderer",
        "Markdown dialects differ in table support, heading anchors and raw HTML handling. A preview in one renderer is not proof that another publishing system will produce the same result. Test the actual destination. CommonMark, GitHub Flavored Markdown and static-site plugins handle line breaks, autolinks, task lists and footnotes differently."
      ],
      [
        "Inspect links and headings",
        "Use descriptive link text and a logical heading hierarchy. If a heading becomes a URL slug, check for collisions and avoid changing established public URLs without redirects. Test internal links after renaming sections. Never skip heading levels purely for visual styling, because screen readers and table-of-contents generators depend on clean nesting."
      ],
      [
        "Handle untrusted markup",
        "Converting Markdown to HTML is not the same as sanitizing it. If users can submit content, use a suitable sanitizer and review the embedding context. Do not assume a preview is safe merely because the source looks like text. Raw HTML blocks, javascript: URLs and inline event attributes can survive careless conversion."
      ],
      [
        "Review changes before release",
        "Compare the revised source with the original using a diff. Inspect the rendered document on a narrow screen, especially long code lines and tables. Preserve the original source and verify that examples remain accurate."
      ],
      [
        "Inspect rendered output safely",
        "Preview headings, links, tables and code fences using the destination renderer. Markdown dialects differ, and embedded HTML may be disabled or sanitized. Check that links point to the intended destination and that code examples contain no secrets."
      ],
      [
        "Step-by-step documentation review workflow with MCKI tools",
        "First, build or clean structured reference grids using MCKI's Markdown Table Generator. Entering values in a structured grid ensures matching column counts, aligned separator rows and consistent escaping when data contains vertical bars or punctuation.\n\nSecond, generate consistent, collision-free URL paths and heading anchors with the Slug Generator. Test titles containing punctuation, accents, ampersands and repeated words so you know the exact anchor string your docs will produce before linking to it from other pages.\n\nThird, preview the rendered HTML output in the Markdown to HTML converter. Inspect how headings nest, whether fenced code blocks preserve indentation and angle brackets properly, whether tables render balanced rows and cells, and whether special characters like ampersands or quotes are escaped cleanly.\n\nFourth, compare the updated Markdown source against the previously published version using Text Diff. A side-by-side diff catches accidental deletions, shifted table delimiters, altered CLI flags or unintentionally modified numeric examples that are easy to overlook when skimming a rendered preview alone."
      ],
      [
        "Worked example: reviewing an updated API reference guide",
        "Suppose a technical writer updates a Markdown guide introducing a new API rate-limit table, renaming a section from \"Rate Limits & Quotas\" to \"Usage Limits\", and adding a curl example containing angle brackets and query parameters.\n\nFirst, the writer formats the three-column header table in the Markdown Table Generator so one cell containing a literal pipe separator (such as GET | POST) is properly escaped and does not split the row into four columns. Next, passing the new heading into Slug Generator outputs usage-limits, alerting the writer that three existing docs still link to #rate-limits--quotas. Updating those internal links prevents silent broken anchor jumps.\n\nThird, converting the draft in Markdown to HTML confirms the curl snippet displays literal angle brackets as text inside a pre/code block rather than swallowing them as empty HTML tags. Finally, pasting the old and new Markdown files into Text Diff highlights an unintended edit where a numeric retry timeout changed from 30 seconds to 3 seconds during copy-editing. Catching both the broken anchor and the numeric typo before release keeps the documentation trustworthy."
      ],
      [
        "Common mistakes and troubleshooting",
        "A frequent Markdown bug is leaving unescaped pipe characters or mismatched column counts in tables. Most parsers drop extra cells or collapse the entire table into plain text when a separator row does not match the header row.\n\nAnother common error is forgetting a blank line before or after a list, heading or fenced code block. Some strict parsers merge adjacent lines into the previous paragraph, breaking layout even though a forgiving editor preview looked fine.\n\nWriters also forget that raw HTML embedded inside Markdown behaves unpredictably across platforms. Some repositories strip raw HTML entirely, while others render it verbatim—turning a pasted snippet into a layout break or a cross-site scripting (XSS) vulnerability if user-submitted content is accepted."
      ],
      [
        "Limitations and appropriate alternatives",
        "Local Markdown-to-HTML converters help verify syntax, structure and escaping quickly, yet they cannot test your live site's CSS typography, syntax highlighter, mobile horizontal scrolling or automated link checker. They also do not serve as an HTML sanitizer for untrusted user input.\n\nFor production documentation sites, run an automated CI pipeline that lints Markdown rules, validates internal links and heading anchors, checks code samples against live build tests where feasible, and sanitizes any untrusted rendered HTML using an established library such as DOMPurify configured with a strict allowlist."
      ],
      [
        "Practical verification checklist",
        "Confirm headings follow a logical hierarchy with no skipped levels and no duplicate anchor slugs.\n\nVerify tables render the exact intended number of columns, with literal pipes escaped and narrow-screen overflow checked.\n\nCheck fenced code blocks for matching opening/closing fences, language tags and escaped angle brackets.\n\nTest internal anchor links, external HTTPS links and image paths after renaming any heading or filename.\n\nConfirm user-facing Markdown pipelines sanitize HTML and disallow unsafe URL schemes before rendering.\n\nCompare the revised Markdown source against the previous release with a text diff to catch unintended numeric or copy regressions."
      ],
      [
        "Frequently asked questions",
        "Why does my Markdown table render cleanly in one editor but break on my website? Different parsers implement slightly different extensions for table alignment, empty cells and line breaks inside cells. Always verify output in the target publishing renderer.\n\nShould I rename heading slugs to match edited titles? Only when you update every internal link pointing to the old anchor, or keep an explicit legacy anchor ID so bookmarked links and search snippets keep working.\n\nIs Markdown automatically safe from XSS attacks? No. Markdown rendering is not inherently safe for untrusted input. Disable raw HTML where appropriate, validate link and image URL schemes, and sanitize rendered HTML using a maintained sanitizer configured for the embedding context.\n\nWhy did my list items merge into one paragraph? Ensure there is a blank line separating the preceding paragraph from the first list item, and check that indentation inside nested items matches your parser's dialect."
      ],
      [
        "Test a miniature documentation page with realistic syntax",
        "Create a fictional API guide containing a title, a short paragraph, a list of arguments and a two-column table. Include a value containing a literal vertical bar, a code example containing angle brackets and a link whose visible label explains the destination. Render the Markdown using the local converter, then check the exact renderer you use for publishing. Some platforms interpret table delimiters, line breaks or inline HTML differently.\n\nWhen renaming the heading \"Connection settings\" to \"Connection options\", check existing internal links pointing at its old anchor. If your publication derives stable identifiers from headings, consider keeping explicit identifiers or updating links deliberately. A slug generator can suggest a normalized path, but it cannot know which public links already refer to the old page. Inspect table cells that contain empty values or very long strings, especially at a narrow screen width."
      ],
      [
        "Keep source and output review separate",
        "After editing, compare the updated Markdown with the original using Text Diff. Look for unintended changes to punctuation, code fencing, numeric units and instructions. Then inspect the rendered page independently: source that appears readable can still produce a broken table or malformed link. Do not paste untrusted generated HTML into a website that accepts user submissions without the application-level sanitization and security controls it requires. Preserve the clean Markdown source, verify representative examples against the current application and publish only after navigation and accessibility labels make sense in the actual destination.\n\nCheck mobile readability as part of the same final pass. Long unbreakable strings such as URLs, command flags or wide multi-column tables frequently force horizontal scrolling on narrow phones. Wrapping tables inside a scrollable container and breaking lengthy command examples across readable lines keeps documentation comfortable on every screen size. Finally, verify that image references inside Markdown carry meaningful alternative text describing the screenshot or diagram so readers using assistive technologies or viewing pages over slow connections do not miss essential context.\n\nWhen maintaining team documentation over several releases, keep a small Markdown style checklist inside your repository covering preferred heading capitalization, table formatting, relative link conventions and code-fence language labels. Consistent conventions make pull-request diffs much easier to review, reduce accidental parser surprises across editors and help new contributors ship clean documentation without re-learning formatting quirks on every update. Run your documentation build or preview check before merging to catch detectable broken links, missing image files and malformed tables before publication. Reviewing both raw Markdown diffs and the final rendered page on desktop and mobile widths helps detect rendering and accessibility issues; independently test example correctness and accessibility before publication. Periodically re-testing key snippets against updated product versions keeps reference guides trustworthy over time and prevents subtle syntax drift across major releases."
      ]
    ],
    "tools": [
      "markdown-to-html",
      "markdown-table",
      "text-diff",
      "slug-generator"
    ]
  },
  {
    "slug": "seo-metadata-before-publishing",
    "title": "Prepare page metadata and social cards before publishing",
    "category": "SEO",
    "intro": "Create consistent page titles, canonical links and social sharing metadata, then verify the deployed HTML without treating metadata as a ranking guarantee.",
    "sections": [
      [
        "Start with page intent",
        "A page about coffee brewing should describe its recipe, measurements or method in its title and summary rather than list unrelated search keywords. Read the page first, identify its distinct purpose, and write a useful sentence that matches the material. Reusing a generic site-wide description makes it harder to distinguish individual pages in search results and browser bookmarks."
      ],
      [
        "Choose one preferred page URL",
        "Suppose a product guide can be reached at /coffee/ and /coffee/?utm_source=newsletter. If both show the same content, use the stable preferred address in the canonical field. Do not canonicalize distinct language versions or genuinely different pages solely because their titles resemble each other. Canonical hints should agree with the sitemap and internal links."
      ],
      [
        "Generate and inspect the HTML snippet",
        "Enter the title, description and complete canonical URL in the metadata generator. Add an image URL if the page has a suitable share image. A title containing A & B becomes A &amp; B in the generated markup: the escaped form preserves the text without interpreting it as HTML. Use the resulting snippet in the document head, or populate corresponding CMS fields if a template generates the tags."
      ],
      [
        "Review crawler and sharing settings",
        "Leave the indexing option enabled for a normal public page intended for search discovery. Turn it off only when exclusion is intentional. Check that the published social image returns the intended image rather than an access-denied page. Sharing previews may be cached and vary by service; the generator cannot verify image availability or reproduce a platform's final card."
      ],
      [
        "Inspect the actual deployed page",
        "After deployment, view the resulting source or rendered head and look for duplicate titles, descriptions, canonical references and robots directives. Compare the canonical with the URL supplied to the sitemap generator. Use a crawler or the relevant webmaster console to check indexing behavior instead of assuming generated tags are sufficient. Search engines may select different snippets based on the query."
      ],
      [
        "Keep a release record",
        "Save the previous metadata before updating a template and test a few pages that have different types of content. Check very short and long headlines, quotes inside descriptions and URLs containing query strings. This makes it easier to identify a template-wide mistake and roll back the change without altering established page paths."
      ],
      [
        "Step-by-step metadata preparation workflow with MCKI tools",
        "First, measure title and meta description length with MCKI's Text Counter. Aim for clear, concise phrasing that puts the main topic up front so readers immediately recognize the page even when search engines or chat apps truncate long lines on narrow mobile displays.\n\nSecond, inspect any query parameters on the source URL using the URL Parameters tool. Strip temporary tracking tags such as utm_source, utm_medium or session identifiers when deciding the clean canonical address, while preserving parameters that genuinely select distinct content.\n\nThird, assemble the head tags in the SEO Meta Generator. Fill in the page title, summary description, canonical HTTPS URL, Open Graph title/description/image and Twitter/X card settings. Verify that characters like ampersands, quotes and angle brackets are properly HTML-escaped in the generated output.\n\nFourth, cross-check your canonical URL against the XML Sitemap Generator inventory so every public, indexable canonical URL appears cleanly in your sitemap—and verify that no URL marked noindex slips into the sitemap file."
      ],
      [
        "Worked example: publishing a new guide with clean canonical and social tags",
        "Imagine launching a guide at https://example.com/guides/pour-over-coffee/ that a newsletter will promote with ?utm_source=weekly&utm_campaign=spring. Using the URL Parameters tool clarifies which query keys are tracking-only versus content-defining, confirming the canonical URL should remain https://example.com/guides/pour-over-coffee/ without tracking parameters.\n\nNext, drafting the title \"Pour-Over Coffee Ratio & Timing Guide\" and a concise one-sentence description in Text Counter confirms both read cleanly without fluff or excessive length. Pasting them into SEO Meta Generator produces properly escaped markup where the ampersand renders as &amp; inside HTML attributes and og:url matches the exact canonical address.\n\nFinally, adding https://example.com/guides/pour-over-coffee/ to the XML Sitemap Generator confirms there is no trailing-slash mismatch, no HTTP-versus-HTTPS discrepancy and no duplicate listing. After deploying the page, viewing the live page source confirms exactly one title element, one meta description, one canonical link and a reachable social share image returning HTTP 200."
      ],
      [
        "Common mistakes and troubleshooting",
        "A common template bug is emitting two canonical tags or two meta descriptions—for instance, one hardcoded in a shared layout and a second added by a page component. Conflicting tags force search engines to guess or ignore your hints.\n\nAnother frequent error is leaving staging URLs, localhost references or relative paths in canonical links and og:image tags. Prefer absolute canonical URLs and publicly accessible absolute social image URLs. HTTPS is appropriate for a production HTTPS site; Google can resolve relative canonical links, but absolute links reduce configuration mistakes.\n\nPublishers also accidentally leave a noindex meta tag on a public page after copying a template from a draft, preview or thank-you page. Always inspect the deployed HTML source after launch and cross-check against your sitemap inventory."
      ],
      [
        "Limitations and appropriate alternatives",
        "Clean metadata improves clarity, snippet quality and link-sharing previews, yet it does not guarantee higher search rankings or immediate indexing. Search engines routinely rewrite titles or descriptions to match a specific user query, and social networks cache preview cards aggressively on their own servers.\n\nFor ongoing technical SEO monitoring, pair local metadata generation with automated build checks (verifying uniqueness across every generated HTML page) and official webmaster consoles such as Google Search Console or Bing Webmaster Tools to inspect rendered HTML, canonical selection and crawl status."
      ],
      [
        "Practical verification checklist",
        "Confirm every published page has a unique, accurate title and description that matches its actual content.\n\nVerify the canonical URL is an absolute HTTPS URL stripped of temporary tracking parameters.\n\nCheck that HTML entities inside title and description attributes are properly escaped.\n\nConfirm Open Graph and social card image URLs are absolute, publicly accessible and return HTTP 200.\n\nVerify there are no duplicate title, description, canonical or robots meta tags in the deployed HTML head.\n\nConfirm indexable canonical URLs match the XML sitemap inventory with consistent trailing slashes."
      ],
      [
        "Frequently asked questions",
        "Does a perfect meta description guarantee that search engines will display it verbatim? No. Search engines may use the meta description when it better describes the page and frequently assemble a different snippet from page text that better matches the searcher's specific query.\n\nWhy prefer absolute canonical and social image URLs? Social crawlers and search indexers parse pages outside your site context; absolute HTTPS URLs remove ambiguity about scheme, host and trailing slashes.\n\nWhat should I do if a social preview shows an old image or title after I updated the page? Most social platforms cache link previews for days. Verify the live HTML first, then use the platform's preview refresh or debug tool when available.\n\nCan a canonical tag fix a blocked robots.txt page? No. If crawlers are blocked from fetching a page by robots.txt, they cannot read the canonical or noindex tag inside its HTML head."
      ],
      [
        "Prepare a concrete connected release",
        "Take the fictional coffee guide and a public About page on the same origin. Open the SEO Release Workspace and enter the coffee guide's canonical address, its title and description, and both addresses in the sitemap inventory. Generate the package. Inspect the three generated files: head-tags.html contains the page-specific snippet, sitemap.xml contains the two intended addresses, and robots.txt references the root sitemap on the same origin. Turn off the indexing option while retaining the canonical page in the sitemap, then verify that the workspace reports the conflict rather than producing an inconsistent package.\n\nThis workflow does not replace the site's real metadata configuration. For a CMS, translate the values into the template's fields and check the published source. A generated robots directive and valid sitemap cannot ensure that the page is discoverable through an actual navigation link. Review the deployed page, the website's internal linking and the search provider's diagnostic information separately.\n\nWhen managing multilingual or regional versions of the same page, avoid pointing every translation's canonical tag to the English URL. Each distinct localized page should generally declare itself as its own canonical URL while pairing with reciprocal hreflang link annotations so search engines serve the right language version to the right audience. Finally, review structured data markup (such as Article or BreadcrumbList JSON-LD) alongside your metadata tags to ensure headlines, descriptions, canonical URLs and language codes remain completely consistent between visible page content, meta tags and machine-readable JSON-LD.\n\nTreat metadata as a living editorial asset rather than a one-time checkbox. Whenever a page is substantially rewritten, relocated or merged with another guide, revisit its title, meta description, canonical link and Open Graph preview image in the same pull request. Keeping metadata synchronized with real page content prevents misleading search snippets, improves click-through clarity across social channels and makes technical SEO audits far easier to complete before every major site launch. Verify the live rendered head on a real browser after deployment so template caching or CDN rules cannot quietly serve stale tags to crawlers or visitors. Keep a short list of representative URLs—such as your homepage, a guide page, a tool page and an error page—and inspect each one after any shared layout change. Checking how titles, canonicals, descriptions and social cards render across those four templates catches site-wide regressions before they affect search visibility or link previews. Document every intentional metadata override alongside the page source so future editors know why a specific page diverges from the default template and avoid accidentally reverting it during routine cleanups or future website redesign projects."
      ]
    ],
    "tools": [
      "seo-meta-generator",
      "xml-sitemap-generator",
      "text-counter",
      "url-params"
    ]
  },
  {
    "slug": "robots-and-indexing-checklist",
    "title": "Review robots.txt without accidentally blocking a website",
    "category": "SEO",
    "intro": "Build a small crawler rule group, distinguish crawling from indexing and validate the published file before changing a site's discovery settings.",
    "sections": [
      [
        "Separate access from crawler preferences",
        "Robots.txt communicates preferences to crawlers that follow the protocol; it does not protect a file on a public server. A private customer document must be secured by the application or server, regardless of its robots rules. Avoid placing sensitive identifiers in public crawler rule files merely to discourage discovery. Anyone can fetch https://example.com/robots.txt directly in a browser, so listing secret admin paths there actually advertises where sensitive resources live."
      ],
      [
        "Work through a minimal example",
        "If a test site contains /public/ and /private/, start by entering * as the user-agent and /private/ under Disallow. Generate the file and inspect the exact character sequence. An accidental Disallow: / has much broader effects, so review the generator warning and confirm whether blocking the whole site was intentional. Even a single missing character or stray wildcard can turn a narrow rule into a site-wide crawl block."
      ],
      [
        "Understand exceptions and groups",
        "Allow and Disallow entries can interact when they match paths of different lengths. Avoid conflicting rules until you understand the matching behavior of the intended crawler. The MCKI generator produces a single group, which is useful for a small configuration but does not automatically merge existing groups. Preserve any crawler-specific policy that is still needed."
      ],
      [
        "Do not confuse crawling and indexing",
        "A URL blocked from crawling may still be known to a search engine from links. A noindex directive in a page's HTML generally needs to be visible to the crawler, so blocking discovery and requesting noindex at the same time can prevent the directive from being read. Decide whether the goal is crawl efficiency, index exclusion or actual confidentiality."
      ],
      [
        "Validate deployment at the root",
        "Place robots.txt at the root of the relevant scheme and host. Open the deployed URL directly and check that it returns the intended plain-text configuration rather than a login screen or the application's generic HTML fallback. Verify sitemap addresses independently; adding a Sitemap directive does not itself prove the file exists."
      ],
      [
        "Review changes before launch",
        "Compare the new file with the previous version and review broad path patterns, root-level rules and sitemap entries. Test representative public, intentionally excluded and restricted URLs separately. If you use multiple crawler groups, manage them explicitly and check the behavior in the search provider's diagnostic tools."
      ],
      [
        "Step-by-step robots.txt workflow with MCKI tools",
        "First, list the exact URL prefixes on your site that should be crawled freely versus excluded for crawl efficiency—such as internal search results or session-heavy utility paths. Generate a clean baseline rule group in MCKI's Robots.txt Generator using User-agent: * and explicit, narrow Disallow paths.\n\nSecond, check every public page's intended indexing behavior in the SEO Meta Generator. For pages that must never appear in search results—such as thank-you pages, preview drafts or filtered variants—use an explicit noindex meta tag or X-Robots-Tag HTTP header, and make sure robots.txt does not block crawlers from fetching those pages to see the directive.\n\nThird, generate and cross-check your canonical public inventory in the XML Sitemap Generator so the Sitemap directive added to robots.txt points to an accurate, single-origin HTTPS sitemap containing zero disallowed URLs.\n\nFourth, verify live HTTP responses using the HTTP Status Code reference and your browser developer tools. Confirm that /robots.txt returns HTTP 200 OK with Content-Type text/plain, that blocked private paths actually enforce HTTP 401 or 403 authentication on the server, and that your sitemap URL returns HTTP 200 with valid XML."
      ],
      [
        "Worked example: untangling a conflicting noindex and robots.txt release",
        "Suppose a publishing team launches a staging redesign and notices two weeks after going live that organic traffic vanished and an internal /search?q= page still appears in search results as a bare URL without a description.\n\nInspecting /robots.txt reveals two classic mistakes. First, a staging rule Disallow: / accidentally stayed in the production deployment, instructing well-behaved crawlers not to fetch any public page at all. Checking the live response in the HTTP Status guide confirms /robots.txt itself returned HTTP 200 OK with text/plain, so crawlers could apply the accidental block when they next fetched the file.\n\nSecond, the team had both added Disallow: /search to robots.txt and placed a noindex meta tag inside the /search HTML template via SEO Meta Generator. Because crawlers were forbidden from fetching /search, they could never read the noindex tag—leaving the URL indexed from external links without a snippet. Removing Disallow: / from production, letting crawlers read the noindex directive on /search, and regenerating both robots.txt and the XML sitemap allows crawlers to rediscover public content and process the exclusion after recrawling; recovery is not immediate or guaranteed."
      ],
      [
        "Common mistakes and troubleshooting",
        "The most severe robots.txt mistake is leaving Disallow: / in place after migrating a site from staging to production. Always add an automated release check that asserts your production robots.txt does not contain an unintended root-level block.\n\nAnother frequent error is assuming a single-page app's HTML fallback works for /robots.txt. If the file is missing, some routers serve index.html with HTTP 200 OK, causing crawlers to receive HTML instead of plain-text directives and misinterpret or ignore the file.\n\nTeams also overlook subdomain and protocol boundaries. A robots.txt file placed at https://example.com/robots.txt applies strictly to that scheme, host and port. It does not govern https://www.example.com/ or https://shop.example.com/, each of which requires its own root-level robots.txt file."
      ],
      [
        "Limitations and appropriate alternatives",
        "Robots.txt is a voluntary crawling specification defined by RFC 9309, not an access-control boundary. Malicious scrapers and misbehaving bots routinely ignore it completely. Never rely on Disallow rules to protect admin panels, customer exports, staging environments or confidential PDFs.\n\nFor true privacy, enforce server-side authentication, authorization or IP allowlisting returning HTTP 401 or 403. To remove a public page from search indexes reliably, serve a meta robots noindex tag or X-Robots-Tag header while keeping the page crawlable. To consolidate duplicate URLs cleanly, use canonical links and HTTP 301 redirects."
      ],
      [
        "Practical verification checklist",
        "Confirm /robots.txt is hosted at the exact root of each public scheme and host, returning HTTP 200 OK as text/plain.\n\nVerify there is no accidental Disallow: / rule on production hosts intended for public indexing.\n\nCheck that pages carrying a noindex directive remain crawlable so search engines can read and honor the tag.\n\nConfirm every Sitemap URL listed in robots.txt resolves to HTTP 200 with valid, canonical single-origin XML.\n\nVerify private files and admin routes enforce real authentication (HTTP 401/403) rather than relying on robots.txt.\n\nCompare every robots.txt edit against the previous production version in version control and re-verify in webmaster console diagnostics."
      ],
      [
        "Frequently asked questions",
        "Does adding a path to Disallow prevent people from visiting it? No. Anyone with the URL can open it directly, and malicious bots may crawl it anyway. Protect sensitive resources with real server-side authentication.\n\nWhy does a URL blocked in robots.txt still show up in search results? If other pages link to it, search engines may index the bare URL without fetching its content or reading any noindex tag on the page.\n\nShould I list my sitemap in robots.txt even if I submit it in Search Console? Yes. Placing the absolute HTTPS Sitemap directive in robots.txt helps crawlers that support the Sitemap directive discover the file.\n\nWhat happens if my robots.txt file returns HTTP 404? Most search engines treat a 404 as meaning no crawl restrictions exist. Google handles server errors differently from missing files, including temporary crawl pauses and possible reuse of cached rules; consult its documented error handling."
      ],
      [
        "Compare a release with and without the broad rule",
        "Prepare a sample site containing the public pages / and /guides/ alongside a restricted application path. Generate robots.txt for * and disallow only the intended crawler path. Save the file locally, then try replacing that rule with /. The generator should show a warning because the broader rule can prevent crawling of the intended public areas unless a more specific rule permits them. Do not publish the test file against a live site merely to see what happens.\n\nUse the connected SEO workspace to generate the public URL inventory and automatically reference the root sitemap. Confirm those pages are not accidentally excluded by your chosen crawler policy. If the existing robots.txt contains additional user-agent groups, preserve and review them when merging the generated example. The workspace can surface broad and conflicting rules, but it is not a full crawler simulation. For restricted resources, verify server-side access independently rather than depending on crawler behavior.\n\nKeep an eye on CSS, JavaScript and image directories as well. Blocking static asset folders (such as /assets/ or /_astro/) prevents search engines from rendering your page layout properly to evaluate mobile usability and dynamic content. Allow crawlers to fetch the stylesheets, scripts and images required to render public pages while limiting crawl restrictions to genuinely redundant or internal utility routes.\n\nAs a final safety habit, store environment-specific robots.txt templates clearly in your repository or build pipeline so staging and preview deployments serve Disallow: / while production builds always ship your reviewed public rules. Pair that automated separation with a post-deploy smoke test fetching the live /robots.txt URL, verifying HTTP 200 OK with text/plain headers, checking that key landing pages remain allowed and confirming the Sitemap URL points to the production origin. Catching a misconfigured crawler file seconds after deployment protects weeks of indexing momentum from silent interruption. Keeping a brief change log beside your robots.txt rules explaining why each Disallow entry exists also helps future maintainers distinguish temporary campaign exclusions from permanent utility paths. That way nobody deletes an important protection or leaves an obsolete rule blocking new content months later when ownership shifts between team members, developers, editors or external contractors over time."
      ]
    ],
    "tools": [
      "robots-txt-generator",
      "xml-sitemap-generator",
      "seo-meta-generator",
      "http-status"
    ]
  },
  {
    "slug": "xml-sitemap-release-checklist",
    "title": "Generate and verify an XML sitemap from a URL inventory",
    "category": "SEO",
    "intro": "Turn an existing list of public page addresses into valid sitemap XML, remove duplicate entries and check the file against the deployed website.",
    "sections": [
      [
        "Build a deliberate URL inventory",
        "Export or collect the routes you intend users and search engines to reach. A sitemap should not be a dump of every possible filter, session identifier or account URL. Start with the primary content pages, choose the preferred canonical address for each, and remove URLs that should not appear in normal search results. Curating a clean list sends consistent signals about which pages truly matter."
      ],
      [
        "Validate and generate the list",
        "Paste the addresses into the XML sitemap generator one per line. It checks absolute HTTP(S) URLs, rejects fragments and credentials, and keeps one origin per export. If a list mixes https://example.com/ with https://shop.example.com/, separate them. The generator does not inspect the application or discover URLs beyond your inventory."
      ],
      [
        "Inspect duplicate handling and escaping",
        "Try entering https://example.com/ twice and https://example.com/guide/?a=1&b=2 once. The generated file should contain two entries, with the ampersand encoded as &amp; in the XML. The decoded URL still contains its original query separator. Do not automatically remove trailing slashes or query strings, because distinct variants may mean different things to your server."
      ],
      [
        "Choose the published location",
        "Save the file as sitemap.xml and normally place it at the site's root so its location does not unnecessarily restrict the paths it covers. The generator supports up to 5,000 unique URLs per file, a conservative application limit rather than the full protocol maximum. Large inventories may need several files and a sitemap index, which this tool does not generate."
      ],
      [
        "Verify the files and destination pages",
        "Open the deployed sitemap and inspect the XML for parser errors or unexpected HTML. Compare a sample of its links against real HTTP responses, canonical declarations and indexing directives. Remove redirects and missing pages from the intended inventory where possible. A sitemap that parses correctly can still list pages that should not be indexed."
      ],
      [
        "Submit and monitor",
        "Add the sitemap address to robots.txt where appropriate or submit it through your webmaster console. Discovery and indexing take place separately from sitemap generation, so watch for reported access problems or unexpected exclusions after publishing. Maintain the URL inventory when content changes rather than fabricating modification dates or generating thousands of near-identical addresses."
      ],
      [
        "Step-by-step sitemap release workflow with MCKI tools",
        "First, audit your candidate URL list in MCKI's URL Parser before generating XML. Confirm every entry uses the canonical HTTPS scheme and preferred hostname (consistent www versus non-www), carries no fragment identifiers (#section), contains no tracking query strings and uses consistent trailing slashes matching your live server routing.\n\nSecond, paste the cleaned single-origin inventory into the XML Sitemap Generator. Review the summary counts for accepted unique URLs, removed duplicates and any rejected lines. Inspect the generated XML directly to verify that special characters such as ampersands are properly escaped as &amp; and the XML declaration and urlset namespace are intact.\n\nThird, cross-check representative entries with the SEO Meta Generator rules you use on the site. Confirm that every URL included in sitemap.xml is intended to be indexable (no noindex meta tag or X-Robots-Tag header) and declares itself as its own canonical URL rather than pointing to another page.\n\nFourth, reference the published sitemap URL in your site's crawler configuration using the Robots.txt Generator. Verify that none of the sitemap URLs are accidentally blocked by Disallow rules, and deploy sitemap.xml at the root of your host returning HTTP 200 OK with an XML content type such as application/xml or text/xml."
      ],
      [
        "Worked example: cleaning up a noisy 4-URL pilot release before scaling",
        "Imagine preparing a sitemap for a new microsite and pasting six raw links gathered from spreadsheets and browser bookmarks: https://example.com/, https://example.com/, https://example.com/guides/setup/, http://example.com/guides/setup/, https://example.com/guides/setup/#install, and https://example.com/search?a=1&b=2.\n\nInspecting each link in URL Parser immediately flags three problems: an insecure http:// duplicate of the HTTPS guide page, a #install fragment identifier (which crawlers ignore for document identity) and a query separator that must be escaped when serialized into XML. Removing the fragment and HTTP duplicate, then running the remaining inventory through XML Sitemap Generator deduplicates the repeated homepage entry and escapes the query separator as &amp; inside the loc element.\n\nBefore shipping, the team checks the /search page template against its SEO Meta Generator configuration and realizes /search is actually marked noindex so thin internal search results stay out of search engines. Removing /search from the sitemap inventory resolves the contradiction cleanly. Adding Sitemap: https://example.com/sitemap.xml via Robots.txt Generator and confirming HTTP 200 responses on every remaining entry yields a crisp, contradiction-free sitemap ready for submission."
      ],
      [
        "Common mistakes and troubleshooting",
        "The most frequent sitemap mistake is including non-canonical URLs—such as HTTP variants on an HTTPS site, redirecting legacy slugs (HTTP 301), missing pages (HTTP 404) or pages carrying a noindex directive. These inconsistencies can cause unnecessary crawling or diagnostic warnings; the impact varies by site.\n\nAnother common error is forgetting to escape reserved XML characters in query strings. An unescaped ampersand (&) inside a loc element makes the entire XML document malformed, causing strict parsers to reject every URL in the file.\n\nTeams also make the mistake of stuffing fabricated lastmod timestamps into every entry (for example, resetting all dates to today's build time on every deploy). Search engines learn to ignore inaccurate lastmod values; include lastmod only when it reflects genuine, meaningful content updates."
      ],
      [
        "Limitations and appropriate alternatives",
        "A static sitemap generator works cleanly for curated inventories up to its per-file limit, making it ideal for small-to-medium websites, documentation portals and release sanity checks. However, it does not crawl your live website automatically, detect broken links or generate multi-file sitemap index documents.\n\nFor large ecommerce catalogs, news sites or multi-language platforms exceeding thousands of dynamic URLs, generate sitemaps programmatically from your CMS or database at build or request time, split them into chunked files linked from a sitemap_index.xml, and automate nightly validation checks in CI."
      ],
      [
        "Practical verification checklist",
        "Confirm every URL in sitemap.xml is absolute, uses the canonical HTTPS origin and contains no fragments or credentials.\n\nVerify duplicate URLs are removed and reserved XML characters (such as ampersands) are escaped properly.\n\nCheck that every listed URL returns HTTP 200 OK directly—with no 3xx redirects, 4xx errors or 5xx failures.\n\nConfirm every sitemap URL is indexable (no noindex tag) and self-canonical, matching your internal links.\n\nVerify sitemap.xml is placed at the site root, served with an XML content type and referenced from robots.txt.\n\nKeep the clean source inventory alongside your release notes so future updates can be diffed accurately before republishing."
      ],
      [
        "Frequently asked questions",
        "Does submitting an XML sitemap guarantee that every page will be indexed? No. A sitemap helps search engines discover URLs and understand your preferred canonical inventory, but indexing still depends on content quality, internal linking and crawl accessibility.\n\nShould I include pages marked noindex inside my sitemap? No. Listing a page in your sitemap signals that you want it discovered and considered for indexing, which directly contradicts a noindex directive.\n\nWhy does this generator reject URLs from two different subdomains in one file? It deliberately enforces a single-origin inventory. Search engines may support cross-site sitemap submission under documented ownership or verification conditions.\n\nWhat if my sitemap looks fine in a browser tab but fails validation? Check the HTTP Content-Type header, inspect for stray leading whitespace before the XML declaration, and ensure reserved XML characters are escaped where required; a literal quote in element text does not by itself invalidate XML."
      ],
      [
        "Exercise the URL inventory before publication",
        "Create a sample list with a homepage, a guide page and a repeated guide address. Add a separate entry containing a query value you actually intend to publish. Generate the sitemap, compare the reported duplicate count and inspect the exact location values. Then intentionally add a different origin. The generator should reject the list because this workflow uses one origin per file. This provides a useful acceptance check before feeding a larger route export into the tool.\n\nIn the SEO Release Workspace, use the guide as the canonical page. The combined generator requires that an indexable canonical appear in the supplied inventory and prevents including one explicitly marked noindex. Review every other link using your own application data; the tool cannot infer whether additional URLs are public, canonical or reachable. Keep the inventory and release version together so that subsequent site updates can be compared with the exported sitemap without relying on manually remembered counts.\n\nAfter deployment, automate a quick smoke check comparing the live sitemap count against your expected route inventory and probing a sample of entries for HTTP 200 OK responses without redirect chains. Removing retired URLs promptly while adding newly published canonical guides ensures the sitemap remains an accurate, high-signal map of your site rather than a stale archive of outdated routes.\n\nWhen migrating URL structures or consolidating duplicate articles, update the sitemap in the exact same release that introduces HTTP 301 redirects and updated canonical links. Search engines compare signals across internal links, canonical tags, redirects and sitemaps together; keeping all four synchronized minimizes re-indexing delays and prevents temporary crawl warnings. Retaining a dated export of each released sitemap also gives your team an easy baseline to diff against whenever traffic patterns shift or new sections launch. Pair that habit with periodic HTTP status checks across sampled URLs so retired pages, accidental redirect chains or missing canonical tags are caught early before they clutter crawler reports or dilute discovery of your strongest guides and landing pages. Treating sitemap verification as part of every publishing release keeps search engines aligned with the exact pages you maintain today."
      ]
    ],
    "tools": [
      "xml-sitemap-generator",
      "robots-txt-generator",
      "seo-meta-generator",
      "url-parser"
    ]
  }
];
