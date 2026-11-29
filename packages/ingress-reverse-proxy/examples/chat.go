package examples

import (
	"encoding/base64"
	"encoding/binary"
	"io"
	"log"
	"net/http"
)

// SendMsgPath is the one method the chat page calls
// (blog-frontend/src/chat/commonjs+dts/chat_grpc_web_pb.js). The proxy's
// api-chat route strips /api-chat before passing the request on.
const SendMsgPath = "/kyle_chat.Chat/SendMsg"

// ChatHandler answers the chat page's gRPC-Web call the way envoy and the
// chat relay do when Telegram took the message: an empty GetChatMsg and
// grpc-status 0. It reads the frame only to check one arrived and keeps no
// message text.
//
// The page's client uses the text format (options.format = 'text'), so the
// request and the reply are base64 of the binary frames.
func ChatHandler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost || r.URL.Path != SendMsgPath {
			http.NotFound(w, r)
			return
		}
		raw, err := io.ReadAll(base64.NewDecoder(base64.StdEncoding, r.Body))
		if err != nil || len(raw) < 5 || raw[0] != 0 {
			http.Error(w, "expected one gRPC-Web text frame", http.StatusBadRequest)
			return
		}
		log.Printf("example chat relay: took a %d-byte message and sent it nowhere", binary.BigEndian.Uint32(raw[1:5]))

		w.Header().Set("Content-Type", "application/grpc-web-text+proto")
		w.Header().Set("Access-Control-Expose-Headers", "grpc-status,grpc-message")
		w.Write([]byte(base64.StdEncoding.EncodeToString(SendMsgReply())))
	})
}

// SendMsgReply is the binary body of a successful reply: an empty message
// frame, then the trailer frame with grpc-status 0.
func SendMsgReply() []byte {
	trailer := []byte("grpc-status:0\r\ngrpc-message:\r\n")
	out := []byte{0x00, 0, 0, 0, 0, 0x80, 0, 0, 0, 0}
	binary.BigEndian.PutUint32(out[6:10], uint32(len(trailer)))
	return append(out, trailer...)
}
