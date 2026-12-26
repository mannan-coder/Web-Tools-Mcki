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
        "Compare {\"id\":\"0012\",\"active\":true} with {\"id\":12,\"active\":\"true\"}. Both are syntactically valid JSON, but the identifier and Boolean have changed type. A JSON diff can reveal the changes; a schema check must enforce the intended types."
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
        "Suppose the bakery homepage needs a banner measuring 1200 by 600 pixels. Its aspect ratio is 2:1, which differs from the original photograph's 3:2 ratio. If you simply force the original into those dimensions, the loaf may appear stretched. Instead, crop the photograph to the correct proportions and then resize the result.\n\nA 3000-pixel-wide crop at a 2:1 ratio must be 1500 pixels high. Starting with a 3000 by 2000 photograph, that means removing 500 pixels of height in total. A centered crop would remove 250 pixels from the top and another 250 from the bottom. Use MCKI's Image Cropper to select the region, adjusting the position if the subject sits near an edge. The mathematical center is not always the best visual center.\n\nNext, resize the selected region to the required 1200 by 600 dimensions using the image tools or image workspace. The resulting image has 720,000 pixels, compared with six million in the original. That is an 88 percent reduction in pixel count, not a promise of an equivalent reduction in file size. Inspect the composition at its intended display size before moving to format selection."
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
        "The qualification certificate in our example introduces an important distinction. A visible handwritten signature or an image of a signature is not the same thing as a cryptographic digital signature. A digital signature can bind document data to a signing certificate and provide evidence that signed content has not been modified in an unauthorized way.\n\nCopying pages from a digitally signed PDF into a newly assembled document generally does not preserve the original document's cryptographic signature as a valid signature over the new file. The visible signature appearance may still be present, which can make the resulting copy look authentic even though its verification status has changed.\n\nKeep the signed original separately and inspect its signature status in a suitable PDF viewer. If the recipient requires a verifiable signed original, submit it according to their instructions rather than reconstructing it. MCKI's signature-related utility should not be treated as a substitute for certificate-based signature validation. The distinction matters particularly for official records, contracts and qualification documents."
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
        "Suppose the shop sells a product for 200 and reduces its price by 15 percent during a promotion. The new price is 170. When the promotion ends, an employee tries to restore the original price by increasing 170 by 15 percent. The calculation produces 195.50, not 200.\n\nWhy did the two changes fail to cancel? The first percentage was calculated from 200, whereas the second was calculated from 170. The first change removed 30, but the second added only 25.50.\n\nTo restore the original price, divide the desired increase of 30 by the current price of 170, then multiply by 100. The required increase is approximately 17.65 percent. The exact value is a repeating decimal, so using the rounded percentage may introduce a small difference depending on how the final price is rounded.\n\nTry the two calculations separately in MCKI's calculator. Write down the starting value beside each result. This simple habit makes the changing denominator visible and explains why equal percentage increases and decreases do not generally cancel each other."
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
        "A commonly encountered signed JWT uses the compact JSON Web Signature representation, consisting of three dot-separated segments. The first contains a protected header, the second contains a payload, and the third contains signature data. The header and payload use Base64url encoding, a URL-safe representation related to standard Base64.\n\nEncoding does not make those contents confidential. Someone who possesses an ordinary signed JWT can generally read its header and payload without knowing the signing key. Other JWT representations, including encrypted tokens, have different structures and require different processing. Do not assume that every token is a readable three-segment value.\n\nThe header can describe the signing algorithm and provide a key identifier. The payload can contain registered claims and application-specific information. The signature is used by an appropriate verification implementation to check the integrity and authenticity of the signed data.\n\nFor a learning exercise, use a synthetic token issued by an isolated test application with invented identifiers and no access to real services. Open the JWT Decoder and inspect the displayed header and payload. Never paste a live bearer credential into a public demonstration, support ticket or shared screenshot. Possession of a valid bearer token may allow access to the resources it authorizes."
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
        "The emoji 😀 is one Unicode code point, two UTF-16 code units and four UTF-8 bytes. A family emoji can contain several code points while appearing as one grapheme. A database byte limit, JavaScript string length and visible character limit therefore need different checks. Use the metric specified by the destination system."
      ],
      [
        "Test a multi-unit character",
        "The emoji 😀 occupies one Unicode code point, two UTF-16 code units and four UTF-8 bytes. A family emoji can contain several code points while appearing as one grapheme cluster. Determine which metric the destination uses before enforcing a limit. Do not truncate UTF-8 bytes in the middle of a character."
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
        "The pattern ^[A-Z]{2}[0-9]{3}$ expresses the basic shape. Test leading spaces and trailing newlines separately because anchor behavior varies by engine and flags."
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
        "Build a small test matrix",
        "For a pattern intended to match exactly four ASCII digits, try ^[0-9]{4}$ with 0123, 123, 12345, and 12a3. Only the first should match in a single-line input. Test trailing newlines separately because end-anchor behavior differs across engines. Record the engine and flags used in production."
      ],
      [
        "Build positive and negative fixtures",
        "For a rule that accepts exactly three ASCII digits, test 123, 12, 1234, abc and １２３. Only 123 should pass. Test trailing newline behavior separately because end anchors vary across engines. A full-match API can avoid ambiguity where available. If the rule will run on untrusted input, test long nonmatching strings and enforce a reasonable input limit. A browser tester cannot establish identical behavior in every server-side regular expression engine."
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
        "Estimate a page image budget",
        "Six images of 120 KB each total 720 KB before other resources. Reducing each to 80 KB saves 240 KB. These are illustrative transfer sizes, not benchmark results. Measure the actual network requests with cache disabled and check visual quality at the intended display dimensions."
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
        "Comments, anchors, formatting and ordering may not survive conversion. Properties files also lack a universal representation for nested arrays. Agree on a mapping convention before converting a production configuration. Keep the original file and validate the output using the parser that your application actually uses."
      ],
      [
        "Test ambiguous scalar values",
        "A configuration containing a string identifier 001, a Boolean false and a null value should retain their intended types after conversion. Quote strings when the target syntax would otherwise interpret them as numbers or special values. Comments and formatting may be lost even when the data structure survives."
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
        "Include digits, punctuation, accented letters and every script used by the intended page. A subset that contains only English letters may fail on names or currency symbols."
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
        "A postcode can cover multiple addresses and a phone prefix may not identify the current carrier. Email alias rules vary by provider."
      ],
      [
        "Check representation",
        "IPv4 contains 32 bits. Coordinate order matters: latitude 30 and longitude 70 are not interchangeable. A generated MAC address is a synthetic identifier, not evidence of ownership."
      ],
      [
        "Treat lookup results as limited evidence",
        "Domain records may omit registrant details. User agents can be modified. Use fictional samples and avoid sending private identifiers to lookup services unnecessarily."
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
        "Format a small source file and run its tests. Minification should preserve behavior; retain original source for debugging. SQL formatting does not prevent injection."
      ],
      [
        "Protect configuration",
        "Use fictional environment variables in examples. Check tracked files separately because gitignore does not remove existing tracked secrets. Review permissions rather than granting broad write access."
      ],
      [
        "Document and measure",
        "Render architecture diagrams using the target Mermaid version. Token counts depend on the tokenizer; use the model-specific count when estimating input limits."
      ],
      [
        "Make a release fixture",
        "Keep a fictional JSON response, a sample environment file without secrets and a representative URL. Record the expected output for each transformation. Run these fixtures before and after dependency upgrades. A successful formatter output is not a substitute for application integration tests or authorization checks."
      ],
      [
        "Acceptance tests that catch real regressions",
        "For a JSON utility, record a valid input such as {\"id\":\"001\"}, malformed input such as {\"id\":}, and an empty input. The valid case must preserve the string identifier, the malformed case must show an error, and the empty case must not silently report success. Repeat on a narrow viewport and with keyboard navigation. Record the commit, browser and observed output rather than marking a feature passed merely because its page loads. A failed acceptance test should block release until the behavior is corrected or the limitation is documented."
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
        "An identifier distinguishes records but does not grant access. Use an appropriate cryptographic random generator for secrets; a time-sortable identifier can expose generation time."
      ],
      [
        "Check integrity",
        "A hash can compare two byte sequences. HMAC additionally uses a secret key to authenticate a message. Use synthetic test data and reviewed implementations."
      ],
      [
        "Protect passwords",
        "A strength estimate cannot detect every compromised password. Use unique passwords and appropriate password hashing on the server; never paste production credentials into demonstration tools."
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
        "Check platform icon sizes and official photo requirements. For printed barcodes, test a physical sample and obtain legitimate product identifiers where required."
      ],
      [
        "Inspect edges and colors",
        "A transparent cutout can show halos on a contrasting background. GIF palettes limit colors; compare gradients after export. Check image slices for missing pixels at their boundaries."
      ],
      [
        "Review rights and delivery",
        "Only remove watermarks from assets you are authorized to modify. Base64 generally increases size; untrusted SVG needs security review. Image-only PDFs are not automatically searchable."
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
        "A small business homepage might have one hero photograph, six service thumbnails and a logo. Each has a different job. The hero establishes context, thumbnails help visitors distinguish services and the logo identifies the business. Exporting every image at the same dimensions wastes bandwidth or reduces clarity."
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
        "A birthday is usually a calendar date, while an order submission is an instant. A scheduled appointment may need both a local time and a named time zone. Treating all three as interchangeable timestamps can shift a date or change the intended appointment time."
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
        "A local clock time can occur twice during a daylight-saving transition or not occur at all. Include an explicit offset or timezone identifier according to the API contract. Test both transition cases in the actual application rather than assuming a timestamp converter resolves ambiguity."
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
        "A restaurant menu, event poster and product card have different destinations. Start with a stable HTTPS page that works on a phone. If the destination might change, use a redirect under your control and maintain it for as long as the printed material is in circulation."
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
        "Suppose an order API expects a string orderId, an integer quantity and an optional note. Write a fictional valid payload before testing invalid cases. The value \"0017\" must remain a string if leading zeros matter. A formatter alone cannot enforce this requirement."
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
        "A login system needs protected transport and secure password storage. HTTPS does not replace password hashing, and hashing does not replace HTTPS. A reversible encoding such as Base64 is not a password protection mechanism."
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
        "A detailed company logo can look attractive on a large sign and become unreadable in a browser tab. Select a recognizable symbol with clear contrast. Keep a vector or high-resolution original rather than repeatedly resizing a tiny export."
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
        "For a fictional loan of 10000 at a fixed annual nominal rate of 6%, compare 24 and 48 monthly payments. Assume no fees and ordinary monthly amortization. Real lenders may use different conventions or charge additional costs."
      ],
      [
        "Understand the trade-off",
        "Under these assumptions the 24-month payment is about 443.21 and the 48-month payment about 234.85. The longer term lowers the monthly obligation but increases total interest. Use the same principal and rate when comparing terms."
      ],
      [
        "Check total repayment",
        "Multiply the estimated payment by the number of payments, allowing for rounding and the final installment. The shorter example totals roughly 10637 and the longer roughly 11273. A small monthly difference can accumulate over years."
      ],
      [
        "Account for missing costs",
        "Origination fees, insurance, taxes, variable rates and early repayment conditions may change the actual cost. A calculator cannot infer these from a nominal interest rate alone. Compare the lender's documented total cost and payment schedule."
      ],
      [
        "Use the estimate appropriately",
        "Treat the result as a planning example rather than a quotation or eligibility decision. Verify the currency, rate period and term units. If the loan has irregular payments or a balloon balance, a standard amortization estimate may not apply."
      ],
      [
        "Compare equal assumptions",
        "Compare offers using the same principal, term and payment frequency. A lower monthly payment can result from a longer term and higher total interest. Include known fees separately and verify whether the quoted rate is nominal or effective before comparing estimates."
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
        "Create a sample containing a heading, a list, a link, a code block and a table. Include a literal pipe inside a table cell and an ampersand in ordinary text. This exposes rendering differences that a plain paragraph will not reveal."
      ],
      [
        "Check the target renderer",
        "Markdown dialects differ in table support, heading anchors and raw HTML handling. A preview in one renderer is not proof that another publishing system will produce the same result. Test the actual destination."
      ],
      [
        "Inspect links and headings",
        "Use descriptive link text and a logical heading hierarchy. If a heading becomes a URL slug, check for collisions and avoid changing established public URLs without redirects. Test internal links after renaming sections."
      ],
      [
        "Handle untrusted markup",
        "Converting Markdown to HTML is not the same as sanitizing it. If users can submit content, use a suitable sanitizer and review the embedding context. Do not assume a preview is safe merely because the source looks like text."
      ],
      [
        "Review changes before release",
        "Compare the revised source with the original using a diff. Inspect the rendered document on a narrow screen, especially long code lines and tables. Preserve the original source and verify that examples remain accurate."
      ],
      [
        "Inspect rendered output safely",
        "Preview headings, links, tables and code fences using the destination renderer. Markdown dialects differ, and embedded HTML may be disabled or sanitized. Check that links point to the intended destination and that code examples contain no secrets."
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
        "A page about coffee brewing should describe its recipe, measurements or method in its title and summary rather than list unrelated search keywords. Read the page first, identify its distinct purpose, and write a useful sentence that matches the material. Reusing a generic site-wide description makes it harder to distinguish individual pages."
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
        "Robots.txt communicates preferences to crawlers that follow the protocol; it does not protect a file on a public server. A private customer document must be secured by the application or server, regardless of its robots rules. Avoid placing sensitive identifiers in public crawler rule files merely to discourage discovery."
      ],
      [
        "Work through a minimal example",
        "If a test site contains /public/ and /private/, start by entering * as the user-agent and /private/ under Disallow. Generate the file and inspect the exact character sequence. An accidental Disallow: / has much broader effects, so review the generator warning and confirm whether blocking the whole site was intentional."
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
        "Export or collect the routes you intend users and search engines to reach. A sitemap should not be a dump of every possible filter, session identifier or account URL. Start with the primary content pages, choose the preferred canonical address for each, and remove URLs that should not appear in normal search results."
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
