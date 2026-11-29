package config

import (
	"os"

	"ingress-reverse-proxy/logger"

	"github.com/spf13/viper"
)

func SetEnv(env string) {
	switch env {
	case "prod":
		os.Setenv("ROOT_PATH", "/app")
		viper.Set("ROOT_PATH", "/app")
	case "examples":
		// script/server runs the proxy from whatever folder the repository
		// was cloned into, so the folder comes from the environment rather
		// than from a path written here. Logs go under .work/ with the rest
		// of the example run, not into the package.
		root := os.Getenv("ROOT_PATH")
		if root == "" {
			panic("PROXY_ENV=examples needs ROOT_PATH, the packages/ingress-reverse-proxy folder; script/server sets it")
		}
		viper.Set("ROOT_PATH", root)
	default:
		os.Setenv("ROOT_PATH", "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy")
		viper.Set("ROOT_PATH", "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy")
	}

	logPath := viper.GetString("ROOT_PATH") + "/logs"
	if env == "examples" && os.Getenv("LOG_PATH") != "" {
		logPath = os.Getenv("LOG_PATH")
	}
	os.Setenv("LOG_PATH", logPath)
	viper.Set("LOG_PATH", logPath)

	logger.InitLogger()
	logger.Log.Info("hi! i'm kyle!")

	os.Setenv("CONFIG_PATH", viper.GetString("ROOT_PATH")+"/config/common.yaml")
	if err := InitConfig(); err != nil {
		logger.Log.Fatalf("Check Errors, %v", err)
	}
}
