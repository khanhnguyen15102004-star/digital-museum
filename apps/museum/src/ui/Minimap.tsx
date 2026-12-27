export function Minimap() {
    return (
      <div className="panel rounded-xl p-3">
        <div className="mb-2 text-xs gold">
          SƠ ĐỒ BẢO TÀNG
        </div>
  
        <div className="grid grid-cols-3 gap-1">
          {[
            'Sảnh',
            'Phòng 1',
            'Phòng 2',
            'Tư liệu',
            'Chiến trường',
            'Kho'
          ].map((name) => (
            <div
              key={name}
              className="rounded bg-white/10 p-2 text-center text-[10px]"
            >
              {name}
            </div>
          ))}
        </div>
      </div>
    );
  }