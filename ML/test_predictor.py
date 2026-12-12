from predictor import predict_demand

result = predict_demand(
    store_id=1,
    item_id=10,
    days=7
)

for prediction in result:
    print(prediction)